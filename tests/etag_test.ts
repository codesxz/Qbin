import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";

// The getETagValue function is not exported, so we re-implement the same logic for testing.
// We test the etagMiddleware behavior via mock contexts.
function getETagValue(etag: string | null): string {
  if (!etag) return "";
  const match = etag.match(/(\d+)/);
  return match ? match[1] : "0";
}

// ─── getETagValue (internal helper, tested via reimplementation) ───

Deno.test("getETagValue returns empty string for null", () => {
  assertEquals(getETagValue(null), "");
});

Deno.test("getETagValue returns empty string for empty string", () => {
  assertEquals(getETagValue(""), "");
});

Deno.test("getETagValue extracts numeric value from quoted ETag", () => {
  assertEquals(getETagValue('"12345"'), "12345");
});

Deno.test("getETagValue extracts numeric value from unquoted ETag", () => {
  assertEquals(getETagValue("67890"), "67890");
});

Deno.test("getETagValue returns '0' for non-numeric ETag", () => {
  assertEquals(getETagValue("abc"), "0");
});

Deno.test("getETagValue extracts first numeric sequence", () => {
  assertEquals(getETagValue("W/\"42\""), "42");
});

// ─── etagMiddleware behavior ───
// We test the middleware logic by importing and calling it with mock contexts.

import { etagMiddleware } from "../src/middlewares/etag.ts";

function createMockCtx(overrides: {
  method?: string;
  ifNoneMatch?: string | null;
  ifModifiedSince?: string | null;
  stateMetadata?: Record<string, unknown> | null;
  responseStatus?: number;
}) {
  const headers = new Map<string, string>();
  return {
    request: {
      method: overrides.method ?? "GET",
      headers: {
        get(name: string) {
          if (name === "If-None-Match") return overrides.ifNoneMatch ?? null;
          if (name === "If-Modified-Since") return overrides.ifModifiedSince ?? null;
          return null;
        },
      },
    },
    response: {
      status: overrides.responseStatus ?? 200,
      body: "some body" as unknown,
      headers: {
        _map: headers,
        set(k: string, v: string) { headers.set(k, v); },
        get(k: string) { return headers.get(k) ?? null; },
        delete(k: string) { headers.delete(k); },
      },
    },
    state: {
      metadata: overrides.stateMetadata ?? null,
    },
  };
}

Deno.test("etagMiddleware skips non-GET requests", async () => {
  const ctx = createMockCtx({ method: "POST", stateMetadata: { etag: 123 } });
  await etagMiddleware(ctx as any, async () => {});
  assertEquals(ctx.response.status, 200);
  assertEquals(ctx.response.body, "some body");
});

Deno.test("etagMiddleware skips when no metadata", async () => {
  const ctx = createMockCtx({ stateMetadata: null });
  await etagMiddleware(ctx as any, async () => {});
  assertEquals(ctx.response.status, 200);
});

Deno.test("etagMiddleware returns 304 when ETag matches", async () => {
  const ctx = createMockCtx({
    stateMetadata: { etag: 12345 },
    ifNoneMatch: '"12345"',
  });
  await etagMiddleware(ctx as any, async () => {});
  assertEquals(ctx.response.status, 304);
  assertEquals(ctx.response.body, undefined);
});

Deno.test("etagMiddleware sets ETag header when no match", async () => {
  const ctx = createMockCtx({
    stateMetadata: { etag: 99999 },
    ifNoneMatch: '"11111"',
  });
  await etagMiddleware(ctx as any, async () => {});
  assertEquals(ctx.response.status, 200);
  assertEquals(ctx.response.headers.get("ETag"), '"99999"');
});

Deno.test("etagMiddleware returns 304 when If-Modified-Since matches", async () => {
  const metaTime = Math.floor(Date.now() / 1000) - 3600; // 1 hour ago
  const clientDate = new Date((metaTime + 100) * 1000).toUTCString();
  const ctx = createMockCtx({
    stateMetadata: { etag: 0, time: metaTime },
    ifNoneMatch: null,
    ifModifiedSince: clientDate,
  });
  await etagMiddleware(ctx as any, async () => {});
  assertEquals(ctx.response.status, 304);
});

Deno.test("etagMiddleware sets Last-Modified when metadata has time", async () => {
  const metaTime = 1700000000;
  const ctx = createMockCtx({
    stateMetadata: { etag: 55555, time: metaTime },
    ifNoneMatch: null,
    ifModifiedSince: null,
  });
  await etagMiddleware(ctx as any, async () => {});
  assertEquals(ctx.response.headers.get("Last-Modified") !== null, true);
  assertEquals(ctx.response.headers.get("ETag"), '"55555"');
});

Deno.test("etagMiddleware deletes cache-control on non-200 responses", async () => {
  const ctx = createMockCtx({
    stateMetadata: { etag: 123 },
    responseStatus: 404,
  });
  ctx.response.headers.set("cache-control", "max-age=3600");
  await etagMiddleware(ctx as any, async () => {});
  assertEquals(ctx.response.headers.get("cache-control"), null);
});
