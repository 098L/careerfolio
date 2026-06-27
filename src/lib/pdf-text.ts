export const MAX_PDF_BYTES = 5 * 1024 * 1024;
export const MAX_PDF_PAGES = 8;

declare global {
  // pdfjs checks this global before falling back to importing workerSrc.
  // Preloading the worker module avoids Next's server bundle rewriting worker paths.
  var pdfjsWorker: { WorkerMessageHandler?: unknown } | undefined;
}

type PdfTextItemLike = {
  str?: string;
  transform?: number[];
  hasEOL?: boolean;
};

export class PdfTextExtractionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "PdfTextExtractionError";
  }
}

export async function configurePdfWorkerForServer() {
  if (!globalThis.pdfjsWorker?.WorkerMessageHandler) {
    await import("pdfjs-dist/legacy/build/pdf.worker.mjs");
  }
}

export async function extractTextFromPdfFile(file: File) {
  validatePdfFile(file);

  const buffer = await file.arrayBuffer();
  await configurePdfWorkerForServer();
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");

  const loadingTask = pdfjs.getDocument({
    data: new Uint8Array(buffer),
    disableFontFace: true,
    useWorkerFetch: false,
  });

  try {
    const pdf = await loadingTask.promise;
    const pageCount = Math.min(pdf.numPages, MAX_PDF_PAGES);
    const pages: string[] = [];

    for (let pageNumber = 1; pageNumber <= pageCount; pageNumber += 1) {
      const page = await pdf.getPage(pageNumber);
      const content = await page.getTextContent();
      const pageText = formatPdfTextItems(content.items);

      if (pageText) {
        pages.push(pageText);
      }
    }

    const sourceText = pages.join("\n\n").trim();

    if (!sourceText) {
      throw new PdfTextExtractionError("没有从 PDF 中提取到文本。扫描件或图片型 PDF 请改用粘贴文本。");
    }

    const warnings = pdf.numPages > MAX_PDF_PAGES
      ? [`PDF 超过 ${MAX_PDF_PAGES} 页，当前只解析前 ${MAX_PDF_PAGES} 页。`]
      : [];

    return { sourceText, warnings };
  } finally {
    await loadingTask.destroy();
  }
}

export function formatPdfTextItems(items: unknown[]) {
  const lines: string[] = [];
  let currentLine = "";
  let previousY: number | null = null;

  for (const rawItem of items) {
    const item = asPdfTextItem(rawItem);
    const text = normalizePdfItemText(item.str);

    if (!text) {
      continue;
    }

    const y = getPdfItemY(item);
    const startsNewLine = previousY !== null && y !== null && Math.abs(previousY - y) > 5;

    if (startsNewLine || item.hasEOL) {
      pushLine(lines, currentLine);
      currentLine = text;
    } else {
      currentLine = appendPdfText(currentLine, text);
    }

    previousY = y ?? previousY;
  }

  pushLine(lines, currentLine);

  return lines.join("\n").trim();
}

function asPdfTextItem(value: unknown): PdfTextItemLike {
  return value && typeof value === "object" ? value as PdfTextItemLike : {};
}

function validatePdfFile(file: File) {
  const fileName = file.name.toLowerCase();
  const isPdf = file.type === "application/pdf" || fileName.endsWith(".pdf");

  if (!isPdf) {
    throw new PdfTextExtractionError("请上传 PDF 文件，或改用粘贴文本。");
  }

  if (file.size > MAX_PDF_BYTES) {
    throw new PdfTextExtractionError("PDF 文件超过 5MB，请压缩后上传或改用粘贴文本。");
  }

  if (file.size === 0) {
    throw new PdfTextExtractionError("PDF 文件为空，请重新选择文件。");
  }
}

function normalizePdfItemText(value: unknown) {
  return typeof value === "string" ? value.replace(/[ \t\r\f\v]+/g, " ").trim() : "";
}

function getPdfItemY(item: PdfTextItemLike) {
  return Array.isArray(item.transform) && typeof item.transform[5] === "number" ? item.transform[5] : null;
}

function appendPdfText(line: string, text: string) {
  if (!line) {
    return text;
  }

  if (/^[,.;:!?，。；：！？、)]/.test(text) || /[(（]$/.test(line)) {
    return `${line}${text}`;
  }

  return `${line} ${text}`;
}

function pushLine(lines: string[], line: string) {
  const normalized = line.trim();

  if (normalized) {
    lines.push(normalized);
  }
}
