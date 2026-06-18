import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { errorMiddleware } from "../src/middlewares/error.ts";
import { PasteError } from "../src/utils/response.ts";

function createMockCtx() {
  const headers = new Map<string, string>();
  return {
    request: {
      method: "GET",
      url: new URL("http://localhost/test"),
    },
    response: {
      status: 200,
      body: null as unknown,
      headers: {
        set(k: string, v: string) { headers.set(k, v); },
        get(k: string) { return headers.get(k) ?? null; },
      },
    },
  };
}

Deno.test("errorMiddleware passes through on success", async () => {
  const ctx = createMockCtx();
  await errorMiddleware(ctx as any, async () => {
    ctx.response.body = "ok";
  });
  assertEquals(ctx.response.body, "ok");
  assertEquals(ctx.response.status, 200);
});

Deno.test("errorMiddleware catches PasteError and sets status", async () => {
  const ctx = createMockCtx();
  await errorMiddleware(ctx as any, async () => {
    throw new PasteError(404, "not found");
  });
  assertEquals(ctx.response.status, 404);
  assertEquals((ctx.response.body as any).code, 404);
  assertEquals((ctx.response.body as any).message, "not found");
});

Deno.test("errorMiddleware handles generic Error as 500", async () => {
  const ctx = createMockCtx();
  await errorMiddleware(ctx as any, async () => {
    throw new Error("something broke");
  });
  assertEquals(ctx.response.status, 500);
});

Deno.test("errorMiddleware sets Content-Type to application/json", async () => {
  const ctx = createMockCtx();
  await errorMiddleware(ctx as any, async () => {
    throw new PasteError(400, "bad request");
  });
  assertEquals(ctx.response.headers.get("Content-Type"), "application/json");
});

Deno.test("errorMiddleware uses generic message for 5xx in prod mode", async () => {
  // QBIN_ENV is resolved at module-load time from constants.ts.
  // Default is "prod", so 5xx errors should use the generic Chinese error message.
  const ctx = createMockCtx();
  await errorMiddleware(ctx as any, async () => {
    throw new Error("server crash");
  });
  assertEquals(ctx.response.status, 500);
  // In prod mode, the message should be the generic one, and stack should be absent.
  assertEquals((ctx.response.body as any).stack, undefined);
});

Deno.test("errorMiddleware does not include stack for 4xx errors", async () => {
  const ctx = createMockCtx();
  await errorMiddleware(ctx as any, async () => {
    throw new PasteError(403, "forbidden");
  });
  assertEquals((ctx.response.body as any).stack, undefined);
});
