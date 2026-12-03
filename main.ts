// News Image — 3 December 2026: "The World in One Image".
// The entry image (entry.png, drawn at build time) sits beside this file;
// the program copies it to /output/entry.png. Deterministic: the same
// bytes on every run, no network, no writes besides the one output file.
//
// Local run: mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { closeSync, copyFileSync, mkdirSync, openSync, readSync, statSync } from 'node:fs';
import { join } from 'node:path';

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const src = new URL('./entry.png', import.meta.url);
const dst = join(outDir, 'entry.png');

// The gate takes a whole PNG or JPEG of at most 1 MiB and 1024x1024 px.
// Warn on stderr (do not fail) when the picture is past those limits, so a
// local run shows it before submission.
const bytes = statSync(src).size;
if (bytes > 1048576) console.error(`picture cap: entry.png is ${bytes} bytes (max 1048576)`);
const fd = openSync(src, 'r');
const head = Buffer.alloc(24);
readSync(fd, head, 0, head.length, 0);
closeSync(fd);
const pngMagic = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
if (!head.subarray(0, 8).equals(pngMagic)) {
  console.error('picture: entry.png is not a PNG');
} else {
  const width = head.readUInt32BE(16);
  const height = head.readUInt32BE(20);
  if (width > 1024 || height > 1024) {
    console.error(`picture cap: entry.png is ${width}x${height} pixels (max 1024x1024)`);
  }
}

mkdirSync(outDir, { recursive: true });
copyFileSync(src, dst);
// One file out, nothing else touched: the run is byte-identical every time.
