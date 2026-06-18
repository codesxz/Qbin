import { assertEquals, assertInstanceOf } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { PasteError, Response } from "../src/utils/response.ts";

// ─── PasteError ───

Deno.test("PasteError extends Error", () => {
  const err = new PasteError(404, "not found");
  assertInstanceOf(err, Error);
  assertInstanceOf(err, PasteError);
});

Deno.test("PasteError stores status and message", () => {
  const err = new PasteError(403, "forbidden");
  assertEquals(err.status, 403);
  assertEquals(err.message, "forbidden");
});

Deno.test("PasteError.name is 'PasteError'", () => {
  const err = new PasteError(500, "server error");
  assertEquals(err.name, "PasteError");
});

Deno.test("PasteError stores the status as given (no runtime default)", () => {
  // The default of 500 is only in the TS signature; at runtime, whatever is passed is stored.
  const err = new PasteError(500, "test");
  assertEquals(err.status, 500);
});

Deno.test("PasteError preserves stack trace", () => {
  const err = new PasteError(400, "bad");
  assertEquals(typeof err.stack, "string");
  assertEquals(err.stack!.includes("PasteError"), true);
});

// ─── Response function ───

Deno.test("Response sets ctx.response.status and body", () => {
  const ctx = {
    response: { status: 0, body: null as unknown },
  };
  Response(ctx, 200, "ok");
  assertEquals(ctx.response.status, 200);
  assertEquals(ctx.response.body, { status: 200, message: "ok", data: undefined });
});

Deno.test("Response sets data when provided", () => {
  const ctx = {
    response: { status: 0, body: null as unknown },
  };
  Response(ctx, 200, "ok", { key: "abc" });
  assertEquals(ctx.response.body, {
    status: 200,
    message: "ok",
    data: { key: "abc" },
  });
});

Deno.test("Response sets 4xx status correctly", () => {
  const ctx = {
    response: { status: 0, body: null as unknown },
  };
  Response(ctx, 404, "not found");
  assertEquals(ctx.response.status, 404);
});

Deno.test("Response sets 5xx status correctly", () => {
  const ctx = {
    response: { status: 0, body: null as unknown },
  };
  Response(ctx, 500, "server error");
  assertEquals(ctx.response.status, 500);
});
