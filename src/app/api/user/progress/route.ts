import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import UserModel from "@/models/User";
import {
  applyIdempotentReward,
  mergeProgressSync,
  sanitizeTopicsList,
  type RewardAction,
} from "@/lib/xpDeduplication";
import { evaluateBossSubmission } from "@/lib/challengeEngine";
import { getChapterChallenges } from "@/data/challenges";
import type { BossSubmissionItem } from "@/lib/challengeTypes";

const ProgressSchema = z.object({
  xp: z.number().int().min(0),
  streakDays: z.number().int().min(0),
  completedChapterIds: z.array(z.string()),
  completedTopics: z.array(z.string()),
  defusedTraps: z.array(z.string()),
  masteredFlashcards: z.array(z.string()),
});

function formatUserData(user: {
  xp?: number;
  streak?: number;
  completedChapters?: string[];
  completedTopics?: string[];
  defusedTraps?: string[];
  masteredFlashcards?: string[];
}) {
  return {
    xp: user.xp ?? 0,
    streakDays: user.streak ?? 0,
    completedChapterIds: Array.from(user.completedChapters || []),
    completedTopics: sanitizeTopicsList(user.completedTopics || []),
    defusedTraps: Array.from(user.defusedTraps || []),
    masteredFlashcards: Array.from(user.masteredFlashcards || []),
  };
}

function parseDedicatedAction(
  rawBody: Record<string, unknown>,
): RewardAction | null {
  if (
    rawBody.action === "defuseTrap" ||
    (rawBody.chapterId && rawBody.topicId && rawBody.trapId) ||
    (typeof rawBody.scopedTrapId === "string" &&
      rawBody.scopedTrapId.split("::").length >= 2)
  ) {
    let scopedId =
      typeof rawBody.scopedTrapId === "string" ? rawBody.scopedTrapId : "";
    if (!scopedId || scopedId.split("::").length < 3) {
      const chapterId = String(rawBody.chapterId || "chapter-1");
      const topicId = String(rawBody.topicId || "legacy");
      const rawTrapId = String(rawBody.trapId || scopedId);
      scopedId = `${chapterId}::${topicId}::${rawTrapId}`;
    }
    return { type: "defuseTrap", trapKey: scopedId };
  }

  if (
    rawBody.action === "completeTopic" &&
    typeof rawBody.topicKey === "string"
  ) {
    return { type: "completeTopic", topicKey: rawBody.topicKey };
  }

  if (
    rawBody.action === "completeBossFight" &&
    typeof rawBody.chapterId === "string" &&
    Array.isArray(rawBody.answers)
  ) {
    const chapterQuestions = getChapterChallenges(rawBody.chapterId);
    const evaluation = evaluateBossSubmission(
      chapterQuestions,
      rawBody.answers as BossSubmissionItem[],
    );
    return {
      type: "completeBossFight",
      chapterId: rawBody.chapterId,
      correctCount: evaluation.correctCount,
      badge: evaluation.badge,
    };
  }

  if (
    rawBody.action === "masterFlashcard" &&
    typeof rawBody.flashcardKey === "string"
  ) {
    return { type: "masterFlashcard", flashcardKey: rawBody.flashcardKey };
  }

  if (
    rawBody.action === "completeChapter" &&
    typeof rawBody.chapterId === "string"
  ) {
    return { type: "completeChapter", chapterId: rawBody.chapterId };
  }

  if (rawBody.action === "dailyWarmup" && typeof rawBody.dateKey === "string") {
    return { type: "dailyWarmup", dateKey: rawBody.dateKey };
  }

  return null;
}

export async function GET() {
  const session = await auth();
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await connectDB();
    const user = await UserModel.findOne({
      email: session.user.email.toLowerCase(),
    })
      .select(
        "xp streak completedChapters completedTopics defusedTraps masteredFlashcards",
      )
      .lean();
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({
      ok: true,
      data: formatUserData(user),
    });
  } catch (err: unknown) {
    console.error("Progress fetch error:", err);
    return NextResponse.json(
      {
        error: err instanceof Error ? err.message : "Failed to fetch progress",
      },
      { status: 500 },
    );
  }
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const rawBody = (await req.json()) as Record<string, unknown>;

    // ── Dedicated Server-Validated Idempotent Action Mutations ──
    const dedicatedAction = parseDedicatedAction(rawBody);
    if (dedicatedAction) {
      await connectDB();
      const user = await UserModel.findOne({
        email: session.user.email.toLowerCase(),
      });
      if (!user) {
        return NextResponse.json({ error: "User not found" }, { status: 404 });
      }

      const result = applyIdempotentReward(
        {
          xp: user.xp ?? 0,
          streak: user.streak ?? 0,
          completedChapters: user.completedChapters || [],
          completedTopics: user.completedTopics || [],
          defusedTraps: user.defusedTraps || [],
          masteredFlashcards: user.masteredFlashcards || [],
        },
        dedicatedAction,
      );

      if (result.mutated) {
        user.xp = result.next.xp;
        user.completedChapters = result.next.completedChapters;
        user.completedTopics = result.next.completedTopics;
        user.defusedTraps = result.next.defusedTraps;
        user.masteredFlashcards = result.next.masteredFlashcards;
        await user.save();
      }

      return NextResponse.json({
        ok: true,
        xpAwarded: result.xpAwarded,
        data: formatUserData(user),
      });
    }

    // ── General Sync Payload (Backward-Compatible, Server-Calculated XP Delta) ──
    const parsed = ProgressSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid progress payload", details: parsed.error.format() },
        { status: 400 },
      );
    }

    const {
      xp,
      streakDays,
      completedChapterIds,
      completedTopics,
      defusedTraps,
      masteredFlashcards,
    } = parsed.data;

    await connectDB();

    const user = await UserModel.findOne({
      email: session.user.email.toLowerCase(),
    });
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const isReset =
      xp === 0 &&
      streakDays === 0 &&
      completedChapterIds.length === 0 &&
      completedTopics.length === 0 &&
      defusedTraps.length === 0 &&
      masteredFlashcards.length === 0;

    if (isReset) {
      user.xp = 0;
      user.streak = 0;
      user.completedChapters = [];
      user.completedTopics = [];
      user.defusedTraps = [];
      user.masteredFlashcards = [];
    } else {
      const merged = mergeProgressSync(
        {
          xp: user.xp ?? 0,
          streak: user.streak ?? 0,
          completedChapters: user.completedChapters || [],
          completedTopics: user.completedTopics || [],
          defusedTraps: user.defusedTraps || [],
          masteredFlashcards: user.masteredFlashcards || [],
        },
        {
          streakDays,
          completedChapterIds,
          completedTopics,
          defusedTraps,
          masteredFlashcards,
        },
      );

      user.xp = merged.xp;
      user.streak = merged.streak;
      user.completedChapters = merged.completedChapters;
      user.completedTopics = merged.completedTopics;
      user.defusedTraps = merged.defusedTraps;
      user.masteredFlashcards = merged.masteredFlashcards;
    }

    await user.save();

    return NextResponse.json({
      ok: true,
      data: formatUserData(user),
    });
  } catch (err: unknown) {
    console.error("Progress sync error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Sync failed" },
      { status: 500 },
    );
  }
}
