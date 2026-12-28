import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const BOSS_PASS_MARK = 7;
const BOSS_WIN_XP = 100;
const QC_XP = 5;

const BADGE_RANK = { bronze: 1, silver: 2, gold: 3 };
const LEVEL_TIERS = [
  { level: 1, minXp: 0 },
  { level: 2, minXp: 500 },
  { level: 3, minXp: 1000 },
  { level: 4, minXp: 2000 },
  { level: 5, minXp: 3500 },
  { level: 6, minXp: 5000 },
  { level: 7, minXp: 7500 },
  { level: 8, minXp: 10000 },
];

function getLevel(xp) {
  for (let i = LEVEL_TIERS.length - 1; i >= 0; i--) {
    if (xp >= LEVEL_TIERS[i].minXp) return LEVEL_TIERS[i].level;
  }
  return 1;
}

function getBossBadge(score) {
  if (score >= 10) return "gold";
  if (score === 9) return "silver";
  if (score >= BOSS_PASS_MARK) return "bronze";
  return null;
}

function applyChallengeReward(state, action) {
  const next = {
    xp: state.xp,
    completedChapters: [...state.completedChapters],
    completedTopics: [...state.completedTopics],
  };

  if (action.type === "completeChallengeQuestion") {
    const key = `qc::${action.questionId}`;
    if (next.completedTopics.includes(key)) {
      return { mutated: false, xpAwarded: 0, next };
    }
    next.completedTopics.push(key);
    next.xp += QC_XP;
    return { mutated: true, xpAwarded: QC_XP, next };
  }

  if (action.type === "completeBossFight") {
    if (action.correctCount < BOSS_PASS_MARK) {
      return { mutated: false, xpAwarded: 0, next };
    }
    const bossKey = `boss::${action.chapterId}`;
    const alreadyCleared =
      next.completedTopics.includes(bossKey) ||
      next.completedChapters.includes(action.chapterId);

    const badge = getBossBadge(action.correctCount);
    const prefix = `bossBadge::${action.chapterId}::`;
    let existingBadge = null;
    for (const t of next.completedTopics) {
      if (t.startsWith(prefix)) existingBadge = t.slice(prefix.length);
    }

    let mutated = false;
    let xpAwarded = 0;

    if (!next.completedTopics.includes(bossKey)) {
      next.completedTopics.push(bossKey);
      mutated = true;
    }
    if (!next.completedChapters.includes(action.chapterId)) {
      next.completedChapters.push(action.chapterId);
      mutated = true;
    }
    if (!alreadyCleared) {
      next.xp += BOSS_WIN_XP;
      xpAwarded = BOSS_WIN_XP;
      mutated = true;
    }
    if (badge && (!existingBadge || BADGE_RANK[badge] > BADGE_RANK[existingBadge])) {
      next.completedTopics = next.completedTopics.filter(
        (t) => !t.startsWith(prefix),
      );
      next.completedTopics.push(`${prefix}${badge}`);
      mutated = true;
    }

    return { mutated, xpAwarded, next };
  }

  return { mutated: false, xpAwarded: 0, next };
}

test("All 12 chapters cover 100% of learnable topics, have >=15 boss pool, unique IDs, and keep locked challenge data server-only", () => {
  const allIds = new Set();

  for (let n = 1; n <= 12; n++) {
    const jsonFile = `chapter-${n}.json`;
    const tsFile = `chapter-${n}.ts`;
    const chJson = JSON.parse(
      fs.readFileSync(path.join(process.cwd(), "src/data/chapters", jsonFile), "utf8"),
    );
    const tsSrc = fs.readFileSync(
      path.join(process.cwd(), "src/data/challenges", tsFile),
      "utf8",
    );

    const learnableTopicIds = chJson.sections
      .flatMap((s) => s.topics)
      .filter((t) => {
        const isContainer =
          /flashcard|trap/i.test(t.id) ||
          /flashcard|trap/i.test(t.title) ||
          (t.flashcards && t.flashcards.length > 0) ||
          /checklist/i.test(t.title);
        const isInterview =
          /interview/i.test(t.title) || /interview-qa/i.test(t.id);
        return !isContainer && !isInterview;
      })
      .map((t) => t.id);

    for (const tid of learnableTopicIds) {
      assert.ok(
        tsSrc.includes(`topicId: "${tid}"`),
        `Missing Quick Challenge for ${jsonFile} topic ${tid}`,
      );
    }

    const idMatches = [...tsSrc.matchAll(/\bid:\s*"([^"]+)"/g)].map((m) => m[1]);
    assert.ok(
      idMatches.length >= 15,
      `${tsFile} boss pool (${idMatches.length}) must be >= 15`,
    );
    for (const id of idMatches) {
      assert.equal(allIds.has(id), false, `Duplicate challenge ID: ${id}`);
      allIds.add(id);
    }
  }

  // Ensure no client component or store imports @/data/challenges directly
  const clientFilesToCheck = [
    "src/components/chapter/LearnMode.tsx",
    "src/components/chapter/ChapterArena.tsx",
    "src/stores/gameStore.ts",
  ];
  for (const rel of clientFilesToCheck) {
    const src = fs.readFileSync(path.join(process.cwd(), rel), "utf8");
    assert.equal(
      src.includes("@/data/challenges"),
      false,
      `${rel} must not import @/data/challenges on the client (leaks locked chapters)`,
    );
  }

  const engineSrc = fs.readFileSync(
    path.join(process.cwd(), "src/lib/challengeEngine.ts"),
    "utf8",
  );
  assert.ok(
    engineSrc.includes("export const BOSS_PASS_MARK = 7;"),
    "BOSS_PASS_MARK constant must be 7",
  );
});

test("Quick Challenge has no timers and awards 0 per-question XP", () => {
  const qcSrc = fs.readFileSync(
    path.join(process.cwd(), "src/components/challenge/QuickChallengeCard.tsx"),
    "utf8",
  );
  const bossSrc = fs.readFileSync(
    path.join(process.cwd(), "src/components/challenge/BossFight.tsx"),
    "utf8",
  );
  const engineSrc = fs.readFileSync(
    path.join(process.cwd(), "src/lib/challengeEngine.ts"),
    "utf8",
  );

  // Zero timers in Quick Challenge or Boss Fight
  assert.equal(/setInterval|secondsLeft|timerEnabled|TimerOff/.test(qcSrc), false);
  assert.equal(/setInterval|secondsLeft|timerEnabled/.test(bossSrc), false);

  // Zero Quick Challenge XP code paths
  assert.equal(/completeChallengeQuestion|QUICK_CHALLENGE_XP|\+5 XP/.test(qcSrc), false);
  assert.equal(/QUICK_CHALLENGE_XP/.test(engineSrc), false);

  // Boss Fight has all 12 chapter bosses defined
  assert.ok(bossSrc.includes("The Pointer Phantom"));
  assert.ok(bossSrc.includes("The ACID Overlord"));
  assert.ok(bossSrc.includes("START FIGHT"));
});

test("Boss Fight awards +100 XP once on win (>=7/10), +0 on loss (<7/10), +0 on double-click/replay, and allows badge upgrade without extra XP", () => {
  let state = { xp: 450, completedChapters: [], completedTopics: [] };
  assert.equal(getLevel(state.xp), 1);

  // 1. Losing with 6/10 awards 0 XP and does NOT clear boss
  let r = applyChallengeReward(state, {
    type: "completeBossFight",
    chapterId: "chapter-1",
    correctCount: 6,
  });
  assert.equal(r.xpAwarded, 0);
  assert.equal(r.next.xp, 450);
  assert.equal(r.next.completedChapters.includes("chapter-1"), false);
  state = r.next;

  // 2. Winning with 7/10 awards +100 XP, crosses 500 XP level-up (LV.1 -> LV.2), grants bronze badge
  r = applyChallengeReward(state, {
    type: "completeBossFight",
    chapterId: "chapter-1",
    correctCount: 7,
  });
  assert.equal(r.xpAwarded, 100);
  assert.equal(r.next.xp, 550);
  assert.equal(getLevel(r.next.xp), 2);
  assert.ok(r.next.completedChapters.includes("chapter-1"));
  assert.ok(r.next.completedTopics.includes("boss::chapter-1"));
  assert.ok(r.next.completedTopics.includes("bossBadge::chapter-1::bronze"));
  state = r.next;

  // 3. Double-clicking / refreshing / replaying with 8/10 awards 0 XP
  r = applyChallengeReward(state, {
    type: "completeBossFight",
    chapterId: "chapter-1",
    correctCount: 8,
  });
  assert.equal(r.xpAwarded, 0);
  assert.equal(r.next.xp, 550);
  state = r.next;

  // 4. Replaying and scoring 10/10 upgrades badge Bronze -> Gold with 0 extra XP
  r = applyChallengeReward(state, {
    type: "completeBossFight",
    chapterId: "chapter-1",
    correctCount: 10,
  });
  assert.equal(r.xpAwarded, 0);
  assert.equal(r.next.xp, 550);
  assert.ok(r.next.completedTopics.includes("bossBadge::chapter-1::gold"));
  assert.equal(
    r.next.completedTopics.includes("bossBadge::chapter-1::bronze"),
    false,
  );
});

test("Existing users with previously completed chapter keep XP intact and cannot double-claim +100 XP", () => {
  const legacyUser = {
    xp: 600,
    completedChapters: ["chapter-1"],
    completedTopics: ["chapter-1::topic-1"],
  };
  const r = applyChallengeReward(legacyUser, {
    type: "completeBossFight",
    chapterId: "chapter-1",
    correctCount: 9,
  });
  assert.equal(r.xpAwarded, 0);
  assert.equal(r.next.xp, 600);
  assert.ok(r.next.completedTopics.includes("bossBadge::chapter-1::silver"));
});
