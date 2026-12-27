import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import UserModel from "@/models/User";
import { ProfileClient, type InitialProfileProgress } from "./ProfileClient";

export const metadata = {
  title: "Player Profile | CSRecall",
};

export default async function ProfilePage() {
  // Run session check and cached DB connection warm-up in parallel to eliminate sequential latency
  const [session] = await Promise.all([auth(), connectDB()]);

  if (!session?.user?.email) {
    redirect("/login");
  }

  // Projected lean query on indexed lowercase email — fetches only summary fields needed by Profile & Navbar
  const userDoc = await UserModel.findOne({
    email: session.user.email.toLowerCase(),
  })
    .select(
      "createdAt xp streak completedChapters completedTopics defusedTraps masteredFlashcards",
    )
    .lean();

  const joinDateStr = userDoc?.createdAt
    ? new Date(userDoc.createdAt as Date).toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
      })
    : "Recently";

  const initialProgress: InitialProfileProgress = {
    xp: userDoc?.xp ?? 0,
    streakDays: userDoc?.streak ?? 0,
    completedChapterIds: userDoc?.completedChapters ?? [],
    completedTopics: userDoc?.completedTopics ?? [],
    defusedTrapIds: userDoc?.defusedTraps ?? [],
    masteredFlashcardIds: userDoc?.masteredFlashcards ?? [],
  };

  return (
    <ProfileClient
      user={{
        name: session.user.name || "Player",
        email: session.user.email,
        image: session.user.image,
        joinDate: joinDateStr,
      }}
      initialProgress={initialProgress}
    />
  );
}
