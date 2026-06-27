import { createHmac } from "node:crypto";
import { mapResumeSdkResponseToResumeData } from "./resumesdk-mapper.ts";
import type { ResumeData } from "@/types/resume";

type EnvLike = Record<string, string | undefined>;

export type ResumeSdkConfig = {
  apiUrl: string;
  secretId: string;
  secretKey: string;
};

export type ResumeSdkParseResult = {
  data: ResumeData;
  sourceText: string;
  warnings: string[];
};

export function isResumeSdkConfigured(env: EnvLike = process.env) {
  return Boolean(
    env.RESUMESDK_API_URL?.trim()
    && env.RESUMESDK_SECRET_ID?.trim()
    && env.RESUMESDK_SECRET_KEY?.trim(),
  );
}

export function getResumeSdkConfig(env: EnvLike = process.env): ResumeSdkConfig {
  const apiUrl = env.RESUMESDK_API_URL?.trim();
  const secretId = env.RESUMESDK_SECRET_ID?.trim();
  const secretKey = env.RESUMESDK_SECRET_KEY?.trim();

  if (!apiUrl || !secretId || !secretKey) {
    throw new Error("缺少 ResumeSDK 配置。请检查 RESUMESDK_API_URL、RESUMESDK_SECRET_ID、RESUMESDK_SECRET_KEY。");
  }

  return {
    apiUrl,
    secretId,
    secretKey,
  };
}

export function buildResumeSdkTencentHeaders({
  dateTime = new Date().toUTCString(),
  requestId = cryptoRandomId(),
  secretId,
  secretKey,
}: ResumeSdkConfig & { dateTime?: string; requestId?: string }) {
  const signature = createHmac("sha1", secretKey).update(`x-date: ${dateTime}`).digest("base64");

  return {
    "Content-Type": "application/json; charset=utf-8",
    "request-id": requestId,
    "X-Date": dateTime,
    Authorization: `{"id": "${secretId}", "x-date": "${dateTime}" , "signature": "${signature}"}`,
  };
}

export async function parseResumeFileWithResumeSdk(file: File, env: EnvLike = process.env): Promise<ResumeSdkParseResult> {
  const config = getResumeSdkConfig(env);
  const dateTime = new Date().toUTCString();
  const requestId = cryptoRandomId();
  const buffer = Buffer.from(await file.arrayBuffer());
  const response = await fetch(config.apiUrl, {
    method: "POST",
    headers: buildResumeSdkTencentHeaders({
      ...config,
      dateTime,
      requestId,
    }),
    body: JSON.stringify({
      file_name: file.name || "resume.pdf",
      file_cont: buffer.toString("base64"),
      need_avatar: 0,
    }),
  });

  const responseText = await response.text();

  if (!response.ok) {
    throw new Error(`ResumeSDK 请求失败：HTTP ${response.status}。${responseText.trim().slice(0, 240)}`);
  }

  const body = parseJson(responseText);
  assertResumeSdkSuccess(body);
  const data = mapResumeSdkResponseToResumeData(body);

  return {
    data,
    sourceText: getRawText(body),
    warnings: [],
  };
}

function cryptoRandomId() {
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function parseJson(responseText: string) {
  try {
    return JSON.parse(responseText) as unknown;
  } catch {
    throw new Error("ResumeSDK 返回内容不是合法 JSON。");
  }
}

function assertResumeSdkSuccess(value: unknown) {
  const status = asRecord(asRecord(value).status);
  const code = status.code;

  if (code === undefined || code === 200 || code === "200" || code === 0 || code === "0") {
    return;
  }

  const message = typeof status.message === "string" ? status.message : "未知错误";
  throw new Error(`ResumeSDK 解析失败：${message}`);
}

function getRawText(value: unknown) {
  const result = asRecord(asRecord(value).result);
  return typeof result.raw_text === "string" ? result.raw_text : "";
}

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};
}
