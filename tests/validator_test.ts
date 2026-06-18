import {
  assertEquals,
  assertThrows,
  assertMatch,
} from "https://deno.land/std@0.224.0/assert/mod.ts";
import { parsePathParams, parsePagination, checkPassword } from "../src/utils/validator.ts";
import { PasteError } from "../src/utils/response.ts";

// ─── parsePathParams ───

Deno.test("parsePathParams returns key and pwd from params", () => {
  const result = parsePathParams({ key: "MyKey", pwd: "secret" });
  assertEquals(result.key, "mykey");
  assertEquals(result.pwd, "secret");
});

Deno.test("parsePathParams lowercases the key", () => {
  const result = parsePathParams({ key: "HELLO" });
  assertEquals(result.key, "hello");
});

Deno.test("parsePathParams defaults pwd to empty string when not provided", () => {
  const result = parsePathParams({ key: "abc" });
  assertEquals(result.pwd, "");
});

Deno.test("parsePathParams generates a key for save operation when key is empty", () => {
  const result = parsePathParams({}, "save");
  assertEquals(result.key.length > 0, true);
  assertMatch(result.key, /^[a-f0-9]+$/);
});

Deno.test("parsePathParams returns empty key for non-save operation when key is missing", () => {
  const result = parsePathParams({});
  assertEquals(result.key, "");
});

Deno.test("parsePathParams throws PasteError for key longer than 32 chars", () => {
  assertThrows(
    () => parsePathParams({ key: "a".repeat(33) }),
    PasteError,
  );
});

Deno.test("parsePathParams throws PasteError for key shorter than 2 chars", () => {
  assertThrows(
    () => parsePathParams({ key: "a" }),
    PasteError,
  );
});

Deno.test("parsePathParams throws PasteError for key with invalid characters", () => {
  assertThrows(
    () => parsePathParams({ key: "hello world!" }),
    PasteError,
  );
});

Deno.test("parsePathParams accepts key with dots, hyphens, underscores", () => {
  const result = parsePathParams({ key: "my-key_v1.0" });
  assertEquals(result.key, "my-key_v1.0");
});

Deno.test("parsePathParams throws PasteError for pwd longer than 32 chars", () => {
  assertThrows(
    () => parsePathParams({ key: "valid", pwd: "x".repeat(33) }),
    PasteError,
  );
});

Deno.test("parsePathParams throws PasteError for pwd with invalid characters", () => {
  assertThrows(
    () => parsePathParams({ key: "valid", pwd: "bad pwd!" }),
    PasteError,
  );
});

Deno.test("parsePathParams accepts valid 2-char key", () => {
  const result = parsePathParams({ key: "ab" });
  assertEquals(result.key, "ab");
});

Deno.test("parsePathParams accepts valid 32-char key", () => {
  const result = parsePathParams({ key: "a".repeat(32) });
  assertEquals(result.key, "a".repeat(32));
});

// ─── parsePagination ───

Deno.test("parsePagination returns default page=1 and pageSize=10", () => {
  const url = new URL("http://localhost/list");
  const result = parsePagination(url);
  assertEquals(result.page, 1);
  assertEquals(result.pageSize, 10);
});

Deno.test("parsePagination parses custom page and pageSize", () => {
  const url = new URL("http://localhost/list?page=3&pageSize=25");
  const result = parsePagination(url);
  assertEquals(result.page, 3);
  assertEquals(result.pageSize, 25);
});

Deno.test("parsePagination throws PasteError for page < 1", () => {
  const url = new URL("http://localhost/list?page=0");
  assertThrows(() => parsePagination(url), PasteError);
});

Deno.test("parsePagination throws PasteError for negative page", () => {
  const url = new URL("http://localhost/list?page=-1");
  assertThrows(() => parsePagination(url), PasteError);
});

Deno.test("parsePagination throws PasteError for non-integer page", () => {
  const url = new URL("http://localhost/list?page=1.5");
  assertThrows(() => parsePagination(url), PasteError);
});

Deno.test("parsePagination throws PasteError for pageSize > 100", () => {
  const url = new URL("http://localhost/list?pageSize=101");
  assertThrows(() => parsePagination(url), PasteError);
});

Deno.test("parsePagination throws PasteError for pageSize < 1", () => {
  const url = new URL("http://localhost/list?pageSize=0");
  assertThrows(() => parsePagination(url), PasteError);
});

Deno.test("parsePagination accepts pageSize=100 (boundary)", () => {
  const url = new URL("http://localhost/list?pageSize=100");
  const result = parsePagination(url);
  assertEquals(result.pageSize, 100);
});

Deno.test("parsePagination accepts pageSize=1 (boundary)", () => {
  const url = new URL("http://localhost/list?pageSize=1");
  const result = parsePagination(url);
  assertEquals(result.pageSize, 1);
});

// ─── checkPassword ───

Deno.test("checkPassword returns true when db has no password", () => {
  assertEquals(checkPassword(""), true);
});

Deno.test("checkPassword returns true when db has no password and user provides one", () => {
  assertEquals(checkPassword("", "anything"), true);
});

Deno.test("checkPassword returns true when passwords match", () => {
  assertEquals(checkPassword("secret", "secret"), true);
});

Deno.test("checkPassword returns false when passwords do not match", () => {
  assertEquals(checkPassword("secret", "wrong"), false);
});

Deno.test("checkPassword returns false when db has password but user provides none", () => {
  assertEquals(checkPassword("secret", undefined), false);
});

Deno.test("checkPassword returns false when db has password and user provides empty string", () => {
  assertEquals(checkPassword("secret", ""), false);
});
