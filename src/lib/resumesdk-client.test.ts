import assert from "node:assert/strict";
import test from "node:test";

import {
  buildResumeSdkTencentHeaders,
  getResumeSdkConfig,
  isResumeSdkConfigured,
} from "./resumesdk-client.ts";

test("isResumeSdkConfigured requires Tencent credentials and API URL", () => {
  assert.equal(isResumeSdkConfigured({
    RESUMESDK_API_URL: "https://example.com/ResumeParser",
    RESUMESDK_SECRET_ID: "id",
    RESUMESDK_SECRET_KEY: "key",
  }), true);
  assert.equal(isResumeSdkConfigured({
    RESUMESDK_API_URL: "https://example.com/ResumeParser",
    RESUMESDK_SECRET_ID: "id",
  }), false);
});

test("getResumeSdkConfig reads Tencent cloud market settings", () => {
  const config = getResumeSdkConfig({
    RESUMESDK_API_URL: "https://example.com/ResumeParser",
    RESUMESDK_SECRET_ID: "id",
    RESUMESDK_SECRET_KEY: "key",
  });

  assert.equal(config.apiUrl, "https://example.com/ResumeParser");
  assert.equal(config.secretId, "id");
  assert.equal(config.secretKey, "key");
});

test("buildResumeSdkTencentHeaders creates documented HMAC authorization", () => {
  const headers = buildResumeSdkTencentHeaders({
    secretId: "test-id",
    secretKey: "test-secret",
    dateTime: "Mon, 01 Jan 2024 00:00:00 GMT",
    requestId: "request-1",
  });

  assert.equal(headers["request-id"], "request-1");
  assert.equal(headers["Content-Type"], "application/json; charset=utf-8");
  assert.equal(
    headers.Authorization,
    '{"id": "test-id", "x-date": "Mon, 01 Jan 2024 00:00:00 GMT" , "signature": "gv06mg7NSNHdhrxcp8LA69oZm78="}',
  );
});
