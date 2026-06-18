import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { ResponseMessages } from "../src/utils/messages.ts";

// ─── ResponseMessages ───

Deno.test("ResponseMessages has all expected success keys", () => {
  assertEquals(typeof ResponseMessages.SUCCESS, "string");
  assertEquals(typeof ResponseMessages.LOGGED_OUT, "string");
});

Deno.test("ResponseMessages has all expected error keys", () => {
  assertEquals(typeof ResponseMessages.SERVER_ERROR, "string");
  assertEquals(typeof ResponseMessages.UNAUTHORIZED, "string");
  assertEquals(typeof ResponseMessages.FORBIDDEN, "string");
});

Deno.test("ResponseMessages has all expected content keys", () => {
  assertEquals(typeof ResponseMessages.CONTENT_TOO_LARGE, "string");
  assertEquals(typeof ResponseMessages.INVALID_CONTENT_TYPE, "string");
  assertEquals(typeof ResponseMessages.CONTENT_NOT_FOUND, "string");
});

Deno.test("ResponseMessages has all expected path/key keys", () => {
  assertEquals(typeof ResponseMessages.PATH_EMPTY, "string");
  assertEquals(typeof ResponseMessages.PATH_UNAVAILABLE, "string");
  assertEquals(typeof ResponseMessages.PATH_RESERVED, "string");
  assertEquals(typeof ResponseMessages.KEY_EXISTS, "string");
});

Deno.test("ResponseMessages has all expected auth keys", () => {
  assertEquals(typeof ResponseMessages.PASSWORD_INCORRECT, "string");
  assertEquals(typeof ResponseMessages.LOGIN_REQUIRED, "string");
  assertEquals(typeof ResponseMessages.ADMIN_REQUIRED, "string");
  assertEquals(typeof ResponseMessages.PERMISSION_DENIED, "string");
});

Deno.test("ResponseMessages has all expected security keys", () => {
  assertEquals(typeof ResponseMessages.REFERER_INVALID, "string");
  assertEquals(typeof ResponseMessages.REFERER_DISALLOWED, "string");
  assertEquals(typeof ResponseMessages.TOKEN_INVALID, "string");
});

Deno.test("ResponseMessages has pagination keys", () => {
  assertEquals(typeof ResponseMessages.INVALID_PAGE, "string");
  assertEquals(typeof ResponseMessages.INVALID_PAGE_SIZE, "string");
});

Deno.test("ResponseMessages has db and demo keys", () => {
  assertEquals(typeof ResponseMessages.DB_UPDATE_FAILED, "string");
  assertEquals(typeof ResponseMessages.SYNC_COMPLETED, "string");
  assertEquals(typeof ResponseMessages.DEMO_RESTRICTED, "string");
});

Deno.test("ResponseMessages values are non-empty strings", () => {
  for (const [_key, value] of Object.entries(ResponseMessages)) {
    assertEquals(typeof value, "string");
    assertEquals(value.length > 0, true);
  }
});
