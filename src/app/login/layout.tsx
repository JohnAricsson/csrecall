import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sign In",
  description:
    "Sign in or create a free CSRecall account to unlock Chapters 3–12, Chapter Boss Fights, flashcards, interview traps, and progress tracking.",
  alternates: {
    canonical: "/login",
  },
  openGraph: {
    url: "https://www.csrecall.xyz/login",
    title: "Sign In | CSRecall",
    description:
      "Sign in or create a free CSRecall account to unlock Chapters 3–12, flashcards, interview traps, and progress tracking.",
    type: "website",
    siteName: "CSRecall",
    images: [
      {
        url: "/logo.png",
        width: 512,
        height: 512,
        alt: "CSRecall",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Sign In | CSRecall",
    description:
      "Sign in or create a free CSRecall account to unlock Chapters 3–12, flashcards, interview traps, and progress tracking.",
    images: ["/logo.png"],
  },
};

export default function LoginLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
