import { assertEquals, assertNotEquals, assertMatch } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { getTimestamp, cyrb53, cyrb53_str, generateKey } from "../src/utils/common.ts";

// ─── getTimestamp ───

Deno.test("getTimestamp returns a number close to current epoch seconds", () => {
  const ts = getTimestamp();
  const expected = Math.floor(Date.now() / 1000);
  // Allow 1-second drift
  assertEquals(typeof ts, "number");
  assertEquals(Math.abs(ts - expected) <= 1, true);
});

// ─── cyrb53 (ArrayBuffer variant) ───

Deno.test("cyrb53 returns consistent hash for same input", () => {
  const buf = new TextEncoder().encode("hello world").buffer;
  const h1 = cyrb53(buf);
  const h2 = cyrb53(buf);
  assertEquals(h1, h2);
});

Deno.test("cyrb53 returns different hashes for different inputs", () => {
  const buf1 = new TextEncoder().encode("hello").buffer;
  const buf2 = new TextEncoder().encode("world").buffer;
  assertNotEquals(cyrb53(buf1), cyrb53(buf2));
});

Deno.test("cyrb53 returns different hashes with different seeds", () => {
  const buf = new TextEncoder().encode("test").buffer;
  assertNotEquals(cyrb53(buf, 0), cyrb53(buf, 42));
});

Deno.test("cyrb53 returns a non-negative number", () => {
  const buf = new TextEncoder().encode("anything").buffer;
  const hash = cyrb53(buf);
  assertEquals(hash >= 0, true);
});

Deno.test("cyrb53 handles empty buffer", () => {
  const buf = new Uint8Array(0).buffer;
  const hash = cyrb53(buf);
  assertEquals(typeof hash, "number");
});

// ─── cyrb53_str (string variant) ───

Deno.test("cyrb53_str returns consistent hash for same string", () => {
  assertEquals(cyrb53_str("foo"), cyrb53_str("foo"));
});

Deno.test("cyrb53_str returns different hashes for different strings", () => {
  assertNotEquals(cyrb53_str("foo"), cyrb53_str("bar"));
});

Deno.test("cyrb53_str returns different hashes with different seeds", () => {
  assertNotEquals(cyrb53_str("test", 1), cyrb53_str("test", 2));
});

Deno.test("cyrb53_str handles empty string", () => {
  const hash = cyrb53_str("");
  assertEquals(typeof hash, "number");
});

Deno.test("cyrb53_str default seed is 8125", () => {
  assertEquals(cyrb53_str("x"), cyrb53_str("x", 8125));
});

// ─── generateKey ───

Deno.test("generateKey returns a lowercase string", () => {
  const key = generateKey();
  assertEquals(key, key.toLowerCase());
});

Deno.test("generateKey returns a non-empty string", () => {
  const key = generateKey();
  assertEquals(key.length > 0, true);
});

Deno.test("generateKey returns unique keys on successive calls", () => {
  const keys = new Set(Array.from({ length: 20 }, () => generateKey()));
  assertEquals(keys.size, 20);
});

Deno.test("generateKey contains only hex digits and timestamp digits", () => {
  const key = generateKey();
  assertMatch(key, /^[a-f0-9]+$/);
});
