import { assertEquals, assertRejects } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { withRetry } from "../src/db/helpers/retry.ts";

// ─── withRetry ───

Deno.test("withRetry returns result on first success", async () => {
  const result = await withRetry(() => Promise.resolve(42), 3, 1);
  assertEquals(result, 42);
});

Deno.test("withRetry retries on transient errors then succeeds", async () => {
  let attempt = 0;
  const result = await withRetry(
    () => {
      attempt++;
      if (attempt < 3) {
        const err = new Error("timeout");
        throw err;
      }
      return Promise.resolve("success");
    },
    3,
    1,
  );
  assertEquals(result, "success");
  assertEquals(attempt, 3);
});

Deno.test("withRetry throws immediately on non-transient error", async () => {
  let attempt = 0;
  await assertRejects(
    async () => {
      await withRetry(
        () => {
          attempt++;
          throw new TypeError("not transient");
        },
        3,
        1,
      );
    },
    TypeError,
    "not transient",
  );
  assertEquals(attempt, 1);
});

Deno.test("withRetry throws after max retries exhausted on transient errors", async () => {
  let attempt = 0;
  await assertRejects(
    async () => {
      await withRetry(
        () => {
          attempt++;
          throw new Error("connection timeout");
        },
        2,
        1,
      );
    },
    Error,
    "connection timeout",
  );
  assertEquals(attempt, 3); // initial + 2 retries
});

Deno.test("withRetry recognizes ECONNRESET as transient", async () => {
  let attempt = 0;
  const result = await withRetry(
    () => {
      attempt++;
      if (attempt === 1) {
        const err: any = new Error("reset");
        err.code = "ECONNRESET";
        throw err;
      }
      return Promise.resolve("ok");
    },
    3,
    1,
  );
  assertEquals(result, "ok");
  assertEquals(attempt, 2);
});

Deno.test("withRetry recognizes ECONNREFUSED as transient", async () => {
  let attempt = 0;
  const result = await withRetry(
    () => {
      attempt++;
      if (attempt === 1) {
        const err: any = new Error("refused");
        err.code = "ECONNREFUSED";
        throw err;
      }
      return Promise.resolve("ok");
    },
    3,
    1,
  );
  assertEquals(result, "ok");
});

Deno.test("withRetry recognizes ETIMEDOUT as transient", async () => {
  let attempt = 0;
  const result = await withRetry(
    () => {
      attempt++;
      if (attempt === 1) {
        const err: any = new Error("timed out");
        err.code = "ETIMEDOUT";
        throw err;
      }
      return Promise.resolve("ok");
    },
    3,
    1,
  );
  assertEquals(result, "ok");
});

Deno.test("withRetry recognizes 'too many connections' message as transient", async () => {
  let attempt = 0;
  const result = await withRetry(
    () => {
      attempt++;
      if (attempt === 1) {
        throw new Error("too many connections");
      }
      return Promise.resolve("ok");
    },
    3,
    1,
  );
  assertEquals(result, "ok");
});

Deno.test("withRetry handles retry=0 (no retries, immediate throw)", async () => {
  let attempt = 0;
  await assertRejects(
    async () => {
      await withRetry(
        () => {
          attempt++;
          throw new Error("connection refused");
        },
        0,
        1,
      );
    },
    Error,
  );
  assertEquals(attempt, 1);
});

Deno.test("withRetry passes through async results correctly", async () => {
  const result = await withRetry(
    async () => {
      await new Promise((r) => setTimeout(r, 1));
      return { data: [1, 2, 3] };
    },
    1,
    1,
  );
  assertEquals(result, { data: [1, 2, 3] });
});
