import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { getMime, mimeMap, fontMimeMap, imageMimeMap } from "../src/utils/types.ts";
import type { FileExt, FontExt, ImageExt } from "../src/utils/types.ts";

// ─── fontMimeMap ───

Deno.test("fontMimeMap maps eot correctly", () => {
  assertEquals(fontMimeMap.eot, "application/vnd.ms-fontobject");
});

Deno.test("fontMimeMap maps ttf correctly", () => {
  assertEquals(fontMimeMap.ttf, "font/ttf");
});

Deno.test("fontMimeMap maps woff correctly", () => {
  assertEquals(fontMimeMap.woff, "font/woff");
});

Deno.test("fontMimeMap maps woff2 correctly", () => {
  assertEquals(fontMimeMap.woff2, "font/woff2");
});

Deno.test("fontMimeMap maps svg correctly", () => {
  assertEquals(fontMimeMap.svg, "image/svg+xml");
});

// ─── imageMimeMap ───

Deno.test("imageMimeMap maps png correctly", () => {
  assertEquals(imageMimeMap.png, "image/png");
});

Deno.test("imageMimeMap maps jpg correctly", () => {
  assertEquals(imageMimeMap.jpg, "image/jpeg");
});

Deno.test("imageMimeMap maps jpeg correctly", () => {
  assertEquals(imageMimeMap.jpeg, "image/jpeg");
});

Deno.test("imageMimeMap maps gif correctly", () => {
  assertEquals(imageMimeMap.gif, "image/gif");
});

Deno.test("imageMimeMap maps webp correctly", () => {
  assertEquals(imageMimeMap.webp, "image/webp");
});

Deno.test("imageMimeMap maps ico correctly", () => {
  assertEquals(imageMimeMap.ico, "image/x-icon");
});

Deno.test("imageMimeMap maps svg correctly", () => {
  assertEquals(imageMimeMap.svg, "image/svg+xml");
});

// ─── mimeMap (merged) ───

Deno.test("mimeMap contains all font extensions", () => {
  const fontExts: FontExt[] = ["eot", "svg", "ttf", "woff", "woff2"];
  for (const ext of fontExts) {
    assertEquals(ext in mimeMap, true);
  }
});

Deno.test("mimeMap contains all image extensions", () => {
  const imageExts: ImageExt[] = ["png", "jpg", "jpeg", "gif", "svg", "webp", "ico"];
  for (const ext of imageExts) {
    assertEquals(ext in mimeMap, true);
  }
});

// ─── getMime ───

Deno.test("getMime returns correct MIME for png", () => {
  assertEquals(getMime("png"), "image/png");
});

Deno.test("getMime returns correct MIME for woff2", () => {
  assertEquals(getMime("woff2"), "font/woff2");
});

Deno.test("getMime returns correct MIME for jpg", () => {
  assertEquals(getMime("jpg"), "image/jpeg");
});

Deno.test("getMime returns correct MIME for svg", () => {
  assertEquals(getMime("svg"), "image/svg+xml");
});

Deno.test("getMime returns correct MIME for gif", () => {
  assertEquals(getMime("gif"), "image/gif");
});

Deno.test("getMime returns correct MIME for ico", () => {
  assertEquals(getMime("ico"), "image/x-icon");
});

Deno.test("getMime returns undefined for unknown extension", () => {
  assertEquals(getMime("xyz" as FileExt), undefined);
});
