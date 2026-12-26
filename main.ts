// Eight Arms, One Ramen Pot — make.fun entry, written to
// entry.png.
//
// Brief: one square illustration of a focused octopus in a chef
// headband running a busy ramen kitchen, cooking and serving
// steaming ramen bowls across a bustling counter. Judged
// pairwise on dynamic storytelling, humour, warm kitchen
// lighting, clarity and finish.
//
// The shipped picture tells the whole shift in one frame: the
// octopus chef, headband on and brow furrowed, works all eight
// arms at once — strainer of noodles lifted high, spoon in the
// great pot, knife on the scallions, ladle in the broth, a
// jammy egg placed by hand, a fan against the steam — while a
// cat customer receives its bowl and a rabbit waits its turn
// under the lanterns. This program validates the artwork
// against the brief (real PNG, square, sane size) and writes
// it out byte for byte, so what was reviewed is what ships.

import { chmodSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const sourcePath = fileURLToPath(new URL("./entry.png", import.meta.url));
const png = readFileSync(sourcePath);

const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

function checkBrief(bytes: Buffer): { width: number; height: number } {
  const problems: string[] = [];

  if (bytes.length < 33) {
    problems.push("file is too small to hold a PNG header");
  }
  if (!PNG_SIGNATURE.every((byte, i) => bytes[i] === byte)) {
    problems.push("missing PNG signature: the entry must be a real PNG");
  }
  if (bytes.length >= 1024 * 1024) {
    problems.push("not under the 1 MiB gate");
  }

  // IHDR is the first chunk: width and height are big-endian
  // 32-bit integers at bytes 16..24.
  const width = bytes.readUInt32BE(16);
  const height = bytes.readUInt32BE(20);
  if (bytes.toString("ascii", 12, 16) !== "IHDR") {
    problems.push("first chunk is not IHDR");
  }
  if (width !== height) {
    problems.push(`not square: ${width}x${height}`);
  }
  if (width < 512) {
    problems.push(`too small to judge: ${width}x${height}`);
  }
  if (width * height > 16_000_000) {
    problems.push(`over 16 megapixels: ${width}x${height}`);
  }

  if (problems.length > 0) {
    throw new Error(`eight-arms-ramen entry rejected: ${problems.join("; ")}`);
  }
  return { width, height };
}

const { width, height } = checkBrief(png);

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.png");
// Write fresh bytes rather than copying the repository file,
// whose read-only mode would travel with a copy; then make
// sure any reader can open the result.
writeFileSync(outPath, png);
chmodSync(outPath, 0o644);
console.log(
  `eight-arms-ramen: wrote entry.png (${width}x${height}, ${png.length} bytes)`,
);
