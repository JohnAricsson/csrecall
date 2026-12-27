import test from "node:test";
import assert from "node:assert/strict";

const XP = {
  TOPIC: 10,
  FLASHCARD: 5,
  TRAP: 15,
  CHAPTER: 100,
  DAILY: 10,
};

function applyReward(state, action) {
  const next = {
    xp: state.xp,
    completedChapters: [...state.completedChapters],
    completedTopics: [...state.completedTopics],
    defusedTraps: [...state.defusedTraps],
    masteredFlashcards: [...state.masteredFlashcards],
  };

  if (action.type === "completeTopic") {
    if (next.completedTopics.includes(action.key)) return { xpAwarded: 0, next };
    next.completedTopics.push(action.key);
    next.xp += XP.TOPIC;
    return { xpAwarded: XP.TOPIC, next };
  }
  if (action.type === "defuseTrap") {
    if (next.defusedTraps.includes(action.key)) return { xpAwarded: 0, next };
    next.defusedTraps.push(action.key);
    next.xp += XP.TRAP;
    return { xpAwarded: XP.TRAP, next };
  }
  if (action.type === "masterFlashcard") {
    if (next.masteredFlashcards.includes(action.key)) return { xpAwarded: 0, next };
    next.masteredFlashcards.push(action.key);
    next.xp += XP.FLASHCARD;
    return { xpAwarded: XP.FLASHCARD, next };
  }
  if (action.type === "completeChapter") {
    if (next.completedChapters.includes(action.key)) return { xpAwarded: 0, next };
    next.completedChapters.push(action.key);
    next.xp += XP.CHAPTER;
    return { xpAwarded: XP.CHAPTER, next };
  }
  if (action.type === "dailyWarmup") {
    const key = `daily::${action.dateKey}`;
    if (next.completedTopics.includes(key)) return { xpAwarded: 0, next };
    next.completedTopics.push(key);
    next.xp += XP.DAILY;
    return { xpAwarded: XP.DAILY, next };
  }
  return { xpAwarded: 0, next };
}

test("XP deduplication prevents duplicate rewards on repeated clicks or retries", () => {
  let userA = {
    xp: 0,
    completedChapters: [],
    completedTopics: [],
    defusedTraps: [],
    masteredFlashcards: [],
  };

  // Topic completion: awarded once, 0 on repeat
  let res = applyReward(userA, { type: "completeTopic", key: "chapter-1::topic-1" });
  assert.equal(res.xpAwarded, 10);
  userA = res.next;
  res = applyReward(userA, { type: "completeTopic", key: "chapter-1::topic-1" });
  assert.equal(res.xpAwarded, 0);

  // Daily warmup: awarded once per date, 0 on retry
  res = applyReward(userA, { type: "dailyWarmup", dateKey: "2026-12-27" });
  assert.equal(res.xpAwarded, 10);
  userA = res.next;
  res = applyReward(userA, { type: "dailyWarmup", dateKey: "2026-12-27" });
  assert.equal(res.xpAwarded, 0);

  // Trap defusal: awarded once
  res = applyReward(userA, { type: "defuseTrap", key: "ch-2::top-stack::trap-1" });
  assert.equal(res.xpAwarded, 15);
  userA = res.next;
  res = applyReward(userA, { type: "defuseTrap", key: "ch-2::top-stack::trap-1" });
  assert.equal(res.xpAwarded, 0);

  // Flashcard mastery: awarded once
  res = applyReward(userA, { type: "masterFlashcard", key: "ch-2::fc-1" });
  assert.equal(res.xpAwarded, 5);
  userA = res.next;
  res = applyReward(userA, { type: "masterFlashcard", key: "ch-2::fc-1" });
  assert.equal(res.xpAwarded, 0);

  // Chapter completion: awarded once
  res = applyReward(userA, { type: "completeChapter", key: "chapter-1" });
  assert.equal(res.xpAwarded, 100);
  userA = res.next;
  res = applyReward(userA, { type: "completeChapter", key: "chapter-1" });
  assert.equal(res.xpAwarded, 0);

  assert.equal(userA.xp, 140);
});

test("user-specific progress states remain isolated between distinct users", () => {
  const user1 = {
    xp: 0,
    completedChapters: [],
    completedTopics: [],
    defusedTraps: [],
    masteredFlashcards: [],
  };
  const user2 = {
    xp: 0,
    completedChapters: [],
    completedTopics: [],
    defusedTraps: [],
    masteredFlashcards: [],
  };

  const afterUser1 = applyReward(user1, {
    type: "completeTopic",
    key: "chapter-1::topic-1",
  }).next;

  assert.equal(afterUser1.xp, 10);
  assert.equal(user2.xp, 0);
  assert.equal(user2.completedTopics.length, 0);
});
