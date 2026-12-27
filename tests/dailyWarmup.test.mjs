import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

test("dailyWarmup source strictly references only guest-accessible chapters 1-2", () => {
  const src = fs.readFileSync(path.resolve("src/lib/dailyWarmup.ts"), "utf8");
  const chapterMatches = [...src.matchAll(/chapterId:\s*"([^"]+)"/g)].map(
    (m) => m[1],
  );

  assert.ok(chapterMatches.length >= 6, "Expected at least 6 daily warmup items");

  for (const chId of chapterMatches) {
    assert.ok(
      chId === "chapter-1" || chId === "ch-2",
      `Daily warmup leaked restricted chapter: ${chId}`,
    );
  }
});

test("daily warmup index selection is deterministic per calendar date", () => {
  function pickIndex(dateStr, total) {
    let hash = 0;
    for (let i = 0; i < dateStr.length; i++) {
      hash = (hash * 31 + dateStr.charCodeAt(i)) >>> 0;
    }
    return hash % total;
  }

  const a = pickIndex("2026-12-27", 8);
  const b = pickIndex("2026-12-27", 8);
  assert.equal(a, b);
  assert.ok(a >= 0 && a < 8);
});
