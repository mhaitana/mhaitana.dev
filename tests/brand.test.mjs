import assert from "node:assert/strict";
import test from "node:test";
import fs from "node:fs";
import { MARK_PATH } from "../lib/brand.ts";

const read = (path) => fs.readFileSync(new URL(`../${path}`, import.meta.url));

function pngSize(file) {
  assert.equal(file.subarray(1, 4).toString(), "PNG");
  return [file.readUInt32BE(16), file.readUInt32BE(20)];
}

test("the browser icon draws the same mark as the header", () => {
  assert.ok(read("app/icon.svg").toString().includes(`d="${MARK_PATH}"`));
});

test("generated icons and the share image have the sizes browsers and link previews expect", () => {
  assert.deepEqual(pngSize(read("app/icon1.png")), [512, 512]);
  assert.deepEqual(pngSize(read("app/apple-icon.png")), [180, 180]);
  assert.deepEqual(pngSize(read("public/og.png")), [1200, 630]);
  const favicon = read("app/favicon.ico");
  const sizes = Array.from({ length: favicon.readUInt16LE(4) }, (_, index) => favicon[6 + index * 16]);
  assert.deepEqual(sizes, [16, 32, 48]);
});
