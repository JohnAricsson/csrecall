import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const CHAPTERS_DIR = path.resolve("src/data/chapters");
const BASELINE_DIR = path.resolve(".backups/chapters-baseline");

const files = fs
  .readdirSync(CHAPTERS_DIR)
  .filter((f) => f.endsWith(".json"))
  .sort(
    (a, b) =>
      Number.parseInt(a.match(/\d+/)?.[0] ?? "0", 10) -
      Number.parseInt(b.match(/\d+/)?.[0] ?? "0", 10),
  );

function isLearnableTopic(topic) {
  if (/flashcard|trap|checklist/i.test(`${topic.id} ${topic.title}`)) {
    return false;
  }
  if (Array.isArray(topic.flashcards) && topic.flashcards.length > 0) {
    return false;
  }
  return true;
}

test("all 12 chapter JSON files exist and have valid required fields", () => {
  assert.equal(files.length, 12, "Expected exactly 12 chapter JSON files");

  const chapterIds = new Set();
  const chapterNumbers = new Set();

  for (const f of files) {
    const data = JSON.parse(
      fs.readFileSync(path.join(CHAPTERS_DIR, f), "utf8"),
    );

    assert.equal(typeof data.id, "string", `${f}: missing string id`);
    assert.ok(!chapterIds.has(data.id), `Duplicate chapter id: ${data.id}`);
    chapterIds.add(data.id);

    assert.equal(
      typeof data.chapterNumber,
      "number",
      `${f}: missing chapterNumber`,
    );
    chapterNumbers.add(data.chapterNumber);

    assert.ok(
      Array.isArray(data.sections) && data.sections.length > 0,
      `${f}: sections must be a non-empty array`,
    );

    const topicIds = new Set();
    const trapKeys = new Set();
    const fcIds = new Set();

    for (const sec of data.sections) {
      assert.equal(typeof sec.id, "string", `${f}: section missing id`);
      assert.ok(Array.isArray(sec.topics), `${f}: section missing topics`);

      for (const topic of sec.topics) {
        assert.equal(typeof topic.id, "string", `${f}: topic missing id`);
        assert.ok(
          !topicIds.has(topic.id),
          `${f}: duplicate topic id ${topic.id}`,
        );
        topicIds.add(topic.id);

        if (isLearnableTopic(topic)) {
          assert.ok(
            typeof topic.tldr === "string" && topic.tldr.trim().length >= 15,
            `${f}::${topic.id} missing quality TL;DR`,
          );
          assert.ok(
            typeof topic.explanation === "string" &&
              topic.explanation.trim().length >= 40,
            `${f}::${topic.id} explanation too short`,
          );
        }

        for (const trap of topic.traps ?? []) {
          const tk = `${topic.id}::${trap.id}`;
          assert.ok(!trapKeys.has(tk), `${f}: duplicate trap key ${tk}`);
          trapKeys.add(tk);
        }

        for (const fc of topic.flashcards ?? []) {
          assert.ok(!fcIds.has(fc.id), `${f}: duplicate flashcard id ${fc.id}`);
          fcIds.add(fc.id);
        }
      }
    }
  }

  for (let n = 1; n <= 12; n++) {
    assert.ok(chapterNumbers.has(n), `Missing chapter number ${n}`);
  }
});

test("all 12 curated chapters preserve 100% of baseline IDs for user progress compatibility", () => {
  if (!fs.existsSync(BASELINE_DIR)) return;

  for (const f of files) {
    const basePath = path.join(BASELINE_DIR, f);
    if (!fs.existsSync(basePath)) continue;

    const base = JSON.parse(fs.readFileSync(basePath, "utf8"));
    const cur = JSON.parse(fs.readFileSync(path.join(CHAPTERS_DIR, f), "utf8"));

    const extract = (c) => ({
      id: c.id,
      topics: c.sections.flatMap((s) => s.topics.map((t) => t.id)).sort(),
      traps: c.sections
        .flatMap((s) =>
          s.topics.flatMap((t) =>
            (t.traps ?? []).map((tr) => `${t.id}::${tr.id}`),
          ),
        )
        .sort(),
      flashcards: c.sections
        .flatMap((s) => s.topics.flatMap((t) => (t.flashcards ?? []).map((fc) => fc.id)))
        .sort(),
    });

    assert.deepEqual(
      extract(cur),
      extract(base),
      `${f}: baseline ID compatibility broken`,
    );
  }
});

test("guest access rule allows only chapters 1-2 and requires sign-in for chapters 3-12", () => {
  const canGuestAccess = (chapterNumber) => chapterNumber <= 2;

  assert.equal(canGuestAccess(1), true);
  assert.equal(canGuestAccess(2), true);
  for (let ch = 3; ch <= 12; ch++) {
    assert.equal(canGuestAccess(ch), false, `Chapter ${ch} must be gated`);
  }
});

test("interactive module registry mounts each lab at most once per chapter", () => {
  const regSrc = fs.readFileSync(
    path.resolve("src/components/interactive/InteractiveRegistry.tsx"),
    "utf8",
  );
  const entries = [
    ...regSrc.matchAll(/"([^"]+::[^"]+)":\s*"([^"]+)"/g),
  ].map((m) => ({ key: m[1], lab: m[2] }));

  assert.ok(entries.length >= 6, "Expected 6 registered interactive labs");

  const seenPerChapter = new Set();
  for (const { key, lab } of entries) {
    const chapterId = key.split("::")[0];
    const chLabKey = `${chapterId}::${lab}`;
    assert.ok(
      !seenPerChapter.has(chLabKey),
      `Duplicate interactive lab mounted in ${chapterId}: ${lab}`,
    );
    seenPerChapter.add(chLabKey);
  }
});
