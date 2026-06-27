import { createHmac } from "node:crypto";

type EnvLike = Record<string, string | undefined>;

export type ResumeSdkConfig = {
  apiUrl: string;
  secretId: string;
  secretKey: string;
};

export function isResumeSdkConfigured(env: EnvLike = process.env) {
  return Boolean(env.RESUMESDK_API_URL && env.RESUMESDK_SECRET_ID && env.RESUMESDK_SECRET_KEY);
}

export function getResumeSdkConfig(env: EnvLike = process.env): ResumeSdkConfig {
  return {
    apiUrl: env.RESUMESDK_API_URL || "",
    secretId: env.RESUMESDK_SECRET_ID || "",
    secretKey: env.RESUMESDK_SECRET_KEY || "",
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

function cryptoRandomId() {
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}
