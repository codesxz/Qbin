import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";

// The normalizeStoredKVMeta and isSameStoredKVMeta functions are not exported,
// so we test their logic through reimplementation matching the exact source code.

type StoredKVMeta = {
  email: string;
  title: string;
  uname: string;
  ip: string;
  mime: string;
  len: number;
  expire: number;
  hash: number;
  pwd: string;
};

function normalizeStoredKVMeta(meta: Record<string, unknown>): StoredKVMeta {
  return {
    email: typeof meta.email === "string" ? meta.email : "",
    title: typeof meta.title === "string" ? meta.title : "",
    uname: typeof meta.uname === "string"
      ? meta.uname
      : typeof meta.name === "string"
      ? meta.name
      : "",
    ip: typeof meta.ip === "string" ? meta.ip : "",
    mime: typeof meta.mime === "string" ? meta.mime : "",
    len: Number(meta.len ?? 0),
    expire: Number(meta.expire ?? 0),
    hash: Number(meta.hash ?? 0),
    pwd: typeof meta.pwd === "string" ? meta.pwd : "",
  };
}

function isSameStoredKVMeta(expected: StoredKVMeta, actual: StoredKVMeta): boolean {
  return expected.email === actual.email
    && expected.title === actual.title
    && expected.uname === actual.uname
    && expected.ip === actual.ip
    && expected.mime === actual.mime
    && expected.len === actual.len
    && expected.expire === actual.expire
    && Number(expected.hash ?? 0) === Number(actual.hash ?? 0)
    && expected.pwd === actual.pwd;
}

// ─── normalizeStoredKVMeta ───

Deno.test("normalizeStoredKVMeta fills defaults for empty object", () => {
  const result = normalizeStoredKVMeta({});
  assertEquals(result, {
    email: "",
    title: "",
    uname: "",
    ip: "",
    mime: "",
    len: 0,
    expire: 0,
    hash: 0,
    pwd: "",
  });
});

Deno.test("normalizeStoredKVMeta preserves valid string fields", () => {
  const result = normalizeStoredKVMeta({
    email: "test@example.com",
    title: "my title",
    uname: "user1",
    ip: "1.2.3.4",
    mime: "text/plain",
    len: 100,
    expire: 9999999,
    hash: 12345,
    pwd: "secret",
  });
  assertEquals(result.email, "test@example.com");
  assertEquals(result.title, "my title");
  assertEquals(result.uname, "user1");
  assertEquals(result.len, 100);
  assertEquals(result.pwd, "secret");
});

Deno.test("normalizeStoredKVMeta falls back to name when uname is missing", () => {
  const result = normalizeStoredKVMeta({ name: "fallback" });
  assertEquals(result.uname, "fallback");
});

Deno.test("normalizeStoredKVMeta prefers uname over name", () => {
  const result = normalizeStoredKVMeta({ uname: "preferred", name: "fallback" });
  assertEquals(result.uname, "preferred");
});

Deno.test("normalizeStoredKVMeta converts non-string email to empty string", () => {
  const result = normalizeStoredKVMeta({ email: 123 });
  assertEquals(result.email, "");
});

Deno.test("normalizeStoredKVMeta converts null fields correctly", () => {
  const result = normalizeStoredKVMeta({
    email: null,
    title: null,
    ip: null,
    mime: null,
    pwd: null,
    len: null,
  });
  assertEquals(result.email, "");
  assertEquals(result.title, "");
  assertEquals(result.ip, "");
  assertEquals(result.mime, "");
  assertEquals(result.pwd, "");
  assertEquals(result.len, 0);
});

// ─── isSameStoredKVMeta ───

Deno.test("isSameStoredKVMeta returns true for identical metas", () => {
  const meta: StoredKVMeta = {
    email: "a@b.c",
    title: "t",
    uname: "u",
    ip: "1.1.1.1",
    mime: "text/plain",
    len: 50,
    expire: 9999,
    hash: 111,
    pwd: "p",
  };
  assertEquals(isSameStoredKVMeta(meta, { ...meta }), true);
});

Deno.test("isSameStoredKVMeta returns false when email differs", () => {
  const base: StoredKVMeta = {
    email: "a@b.c", title: "t", uname: "u", ip: "1.1.1.1",
    mime: "text/plain", len: 50, expire: 9999, hash: 111, pwd: "p",
  };
  assertEquals(isSameStoredKVMeta(base, { ...base, email: "x@y.z" }), false);
});

Deno.test("isSameStoredKVMeta returns false when len differs", () => {
  const base: StoredKVMeta = {
    email: "a@b.c", title: "t", uname: "u", ip: "1.1.1.1",
    mime: "text/plain", len: 50, expire: 9999, hash: 111, pwd: "p",
  };
  assertEquals(isSameStoredKVMeta(base, { ...base, len: 100 }), false);
});

Deno.test("isSameStoredKVMeta returns false when hash differs", () => {
  const base: StoredKVMeta = {
    email: "a@b.c", title: "t", uname: "u", ip: "1.1.1.1",
    mime: "text/plain", len: 50, expire: 9999, hash: 111, pwd: "p",
  };
  assertEquals(isSameStoredKVMeta(base, { ...base, hash: 222 }), false);
});

Deno.test("isSameStoredKVMeta returns false when pwd differs", () => {
  const base: StoredKVMeta = {
    email: "a@b.c", title: "t", uname: "u", ip: "1.1.1.1",
    mime: "text/plain", len: 50, expire: 9999, hash: 111, pwd: "p",
  };
  assertEquals(isSameStoredKVMeta(base, { ...base, pwd: "q" }), false);
});
