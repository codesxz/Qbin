import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import {
  VALID_CHARS_REGEX,
  mimeTypeRegex,
  DENO_KV_PROJECT_ID_REGEX,
  HEADERS,
  exactPaths,
  prefixPaths,
} from "../src/config/constants.ts";

// ─── VALID_CHARS_REGEX ───

Deno.test("VALID_CHARS_REGEX accepts alphanumeric strings", () => {
  assertEquals(VALID_CHARS_REGEX.test("abc123"), true);
});

Deno.test("VALID_CHARS_REGEX accepts hyphens, dots, underscores", () => {
  assertEquals(VALID_CHARS_REGEX.test("my-key_v1.0"), true);
});

Deno.test("VALID_CHARS_REGEX rejects spaces", () => {
  assertEquals(VALID_CHARS_REGEX.test("has space"), false);
});

Deno.test("VALID_CHARS_REGEX rejects special characters", () => {
  assertEquals(VALID_CHARS_REGEX.test("no!way"), false);
  assertEquals(VALID_CHARS_REGEX.test("path/to"), false);
  assertEquals(VALID_CHARS_REGEX.test("hello@world"), false);
});

Deno.test("VALID_CHARS_REGEX rejects empty string", () => {
  assertEquals(VALID_CHARS_REGEX.test(""), false);
});

// ─── mimeTypeRegex ───

Deno.test("mimeTypeRegex matches standard MIME types", () => {
  assertEquals(mimeTypeRegex.test("text/plain"), true);
  assertEquals(mimeTypeRegex.test("application/json"), true);
  assertEquals(mimeTypeRegex.test("image/png"), true);
  assertEquals(mimeTypeRegex.test("application/octet-stream"), true);
});

Deno.test("mimeTypeRegex matches MIME types with parameters", () => {
  assertEquals(mimeTypeRegex.test("text/html; charset=utf-8"), true);
});

Deno.test("mimeTypeRegex matches complex MIME types", () => {
  assertEquals(mimeTypeRegex.test("application/vnd.ms-fontobject"), true);
  assertEquals(mimeTypeRegex.test("font/woff2"), true);
});

Deno.test("mimeTypeRegex rejects invalid MIME types", () => {
  assertEquals(mimeTypeRegex.test("notamime"), false);
  assertEquals(mimeTypeRegex.test(""), false);
});

// ─── DENO_KV_PROJECT_ID_REGEX ───

Deno.test("DENO_KV_PROJECT_ID_REGEX matches valid UUID", () => {
  assertEquals(
    DENO_KV_PROJECT_ID_REGEX.test("12345678-1234-1234-1234-123456789abc"),
    true,
  );
});

Deno.test("DENO_KV_PROJECT_ID_REGEX is case insensitive", () => {
  assertEquals(
    DENO_KV_PROJECT_ID_REGEX.test("ABCDEF01-2345-6789-ABCD-EF0123456789"),
    true,
  );
});

Deno.test("DENO_KV_PROJECT_ID_REGEX rejects invalid formats", () => {
  assertEquals(DENO_KV_PROJECT_ID_REGEX.test("not-a-uuid"), false);
  assertEquals(DENO_KV_PROJECT_ID_REGEX.test(""), false);
  assertEquals(DENO_KV_PROJECT_ID_REGEX.test("12345678-1234-1234-1234"), false);
});

// ─── HEADERS ───

Deno.test("HEADERS.HTML contains security headers", () => {
  assertEquals(typeof HEADERS.HTML["X-Content-Type-Options"], "string");
  assertEquals(typeof HEADERS.HTML["X-XSS-Protection"], "string");
  assertEquals(typeof HEADERS.HTML["X-Frame-Options"], "string");
  assertEquals(typeof HEADERS.HTML["Strict-Transport-Security"], "string");
  assertEquals(typeof HEADERS.HTML["Referrer-Policy"], "string");
});

Deno.test("HEADERS.JSON sets content type", () => {
  assertEquals(HEADERS.JSON["Content-Type"], "application/json");
});

Deno.test("HEADERS.CORS sets access control headers", () => {
  assertEquals(HEADERS.CORS["Access-Control-Allow-Origin"], "*");
  assertEquals(typeof HEADERS.CORS["Access-Control-Allow-Methods"], "string");
  assertEquals(typeof HEADERS.CORS["Access-Control-Allow-Headers"], "string");
});

// ─── exactPaths / prefixPaths ───

Deno.test("exactPaths includes expected paths", () => {
  assertEquals(exactPaths.includes("/favicon.ico"), true);
  assertEquals(exactPaths.includes("/login"), true);
  assertEquals(exactPaths.includes("/api/health"), true);
});

Deno.test("prefixPaths includes expected prefixes", () => {
  assertEquals(prefixPaths.includes("/r/"), true);
  assertEquals(prefixPaths.includes("/static/"), true);
  assertEquals(prefixPaths.includes("/api/login/"), true);
});
