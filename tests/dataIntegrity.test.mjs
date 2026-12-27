import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const DATA_DIR = path.join(process.cwd(), "src", "data", "chapters");

// Phase 0 recorded SHA-256 baseline hashes — chapter data must stay byte-identical
const BASELINE_HASHES = {
  "chapter-1.json": "17b41b811bc00b3138c9908ffe911269d5e511e8fbc2b59c7c03a8e4d263c216",
  "Chapter-2.json": "4ac7f47e1814a18c773867639fb0100fd8dc0e120aa64df508f0a4acc91cc397",
  "Chapter-3.json": "9623047994d2d48b6cba509ebc4cb706830c99b2eb04038fa303ca4d9a7c250d",
  "Chapter-4.json": "b0f2545a8fb3db1a2a05e6f69d71437613e88a16d9400452d00be069f3880e19",
  "Chapter-5.json": "506147b88f7065f9fc15f1911a3eda0ef397cff6b5a62e756ac2ca573c09c2a3",
  "Chapter-6.json": "2a47db0097a02c15686ae9c9c771e3e2e1510e5a254fab53f7b127b5af95b40b",
  "Chapter-7.json": "12b1c90408e4dcf50a5dfbdc8450b9ecd48411d05b9d60d9006ca24d910e533e",
  "Chapter-8.json": "0698b86152907d92d30c96b1bd934c29ed262204f509598923521e63f13c6176",
  "Chapter-9.json": "58590f1d5a4939f14b707c73c6278a4226b9d5d694e2456ddad4938620f42d1e",
  "Chapter-10.json": "a3c786d6847d5696bbba5c9424c4c244a174685d8aafc4a29f622ab248858702",
  "Chapter-11.json": "11cd5509717f3c2eecf32ea7c2bd0dd4dba68a068434b8e9a11cc98c9f822fe4",
  "Chapter-12.json": "f580d8c6688655a0fba9ea941d55e7ee4863fc803b15d6baf9abcbf3570c4cb8",
};

test("all 12 chapter JSON files are byte-identical to Phase 0 SHA-256 baseline", () => {
  const actualFiles = fs
    .readdirSync(DATA_DIR)
    .filter((f) => f.endsWith(".json"))
    .sort();
  const expectedFiles = Object.keys(BASELINE_HASHES).sort();

  assert.deepEqual(
    actualFiles,
    expectedFiles,
    "Chapter JSON file list must not change",
  );

  for (const file of expectedFiles) {
    const text = fs.readFileSync(path.join(DATA_DIR, file), "utf8").replace(/\r\n/g, "\n");
    const hash = crypto.createHash("sha256").update(text, "utf8").digest("hex");
    assert.equal(
      hash,
      BASELINE_HASHES[file],
      `Data integrity violation: ${file} hash changed`,
    );
  }
});
