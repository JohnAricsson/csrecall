import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sign In",
  description:
    "Sign in or create a 100% free CSRecall account to unlock Chapters 3–12, Chapter Boss Fights, flashcards, interview traps, and cloud XP tracking.",
  alternates: {
    canonical: "/login",
  },
  openGraph: {
    url: "https://www.csrecall.xyz/login",
    title: "Sign In | CSRecall",
    description:
      "All 12 core CSE chapters are 100% free. Sign in to unlock Chapters 3–12 and save your progress.",
  },
};

export default function LoginLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
