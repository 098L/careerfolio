import OpenAI from "openai";

type ChatMessage = OpenAI.Chat.Completions.ChatCompletionMessageParam;
type DeepSeekTask = "parse" | "compose" | "generate-html";
type EnvLike = Record<string, string | undefined>;
type DeepSeekRequestOptions = {
  timeoutMs?: number;
  maxRetries?: number;
  signal?: AbortSignal;
};

let deepSeekClient: OpenAI | null = null;

const DEFAULT_DEEPSEEK_TIMEOUT_MS = 50_000;

export function getDeepSeekClient() {
  if (deepSeekClient) {
    return deepSeekClient;
  }

  const apiKey = process.env.DEEPSEEK_API_KEY;

  if (!apiKey) {
    throw new Error("缺少 DEEPSEEK_API_KEY。请在本地 .env.local 或部署平台环境变量中配置。");
  }

  deepSeekClient = new OpenAI({
    apiKey,
    baseURL: "https://api.deepseek.com",
    timeout: getDeepSeekTimeoutMs(),
    maxRetries: 1,
  });

  return deepSeekClient;
}

function getDeepSeekTimeoutMs() {
  const raw = process.env.DEEPSEEK_TIMEOUT_MS;
  const parsed = raw ? Number(raw) : DEFAULT_DEEPSEEK_TIMEOUT_MS;
  return Number.isFinite(parsed) && parsed > 0 ? parsed : DEFAULT_DEEPSEEK_TIMEOUT_MS;
}

export function getDeepSeekModelName(task: DeepSeekTask, env: EnvLike = process.env) {
  if (task === "parse") {
    return env.DEEPSEEK_PARSE_MODEL || env.DEEPSEEK_MODEL || "deepseek-v4-pro";
  }

  if (task === "generate-html") {
    return env.DEEPSEEK_HTML_MODEL || env.DEEPSEEK_MODEL || "deepseek-v4-pro";
  }

  return env.DEEPSEEK_COMPOSE_MODEL || env.DEEPSEEK_MODEL || "deepseek-v4-pro";
}

export async function completeResumeJsonWithDeepSeek(messages: ChatMessage[], task: DeepSeekTask = "parse") {
  const model = getDeepSeekModelName(task);
  const completion = await getDeepSeekClient().chat.completions.create({
    model,
    messages,
    response_format: { type: "json_object" },
    temperature: 0.2,
  });

  const content = completion.choices[0]?.message.content;

  if (!content) {
    throw new Error("DeepSeek 未返回可解析内容。");
  }

  return content;
}

export async function completeResumeTextWithDeepSeek(
  messages: ChatMessage[],
  task: DeepSeekTask = "generate-html",
  options: DeepSeekRequestOptions = {},
) {
  const model = getDeepSeekModelName(task);
  const completion = await getDeepSeekClient().chat.completions.create({
    model,
    messages,
    ...(task === "generate-html" ? { response_format: { type: "json_object" } as const } : {}),
    temperature: 0.3,
  }, {
    ...(options.timeoutMs ? { timeout: options.timeoutMs } : {}),
    ...(typeof options.maxRetries === "number" ? { maxRetries: options.maxRetries } : {}),
    ...(options.signal ? { signal: options.signal } : {}),
  });

  const content = completion.choices[0]?.message.content;

  if (!content) {
    throw new Error("DeepSeek 未返回可解析内容。");
  }

  return content;
}
