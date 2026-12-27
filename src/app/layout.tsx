import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Noto_Sans_Bengali } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "./globals.css";
import { Navbar } from "@/components/shell/Navbar";
import { Footer } from "@/components/shell/Footer";
import { Providers } from "@/components/shell/Providers";
import { ArcadeAmbientBg } from "@/components/dashboard/ArcadeAmbientBg";
import { getAllChapters } from "@/lib/chapters";
import { getLearnableTopics, stripLeadingEmoji } from "@/lib/topicUtils";
import type { SearchEntry } from "@/components/shell/CommandPalette";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

const notoBengali = Noto_Sans_Bengali({
  variable: "--font-bengali",
  subsets: ["bengali"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL || "https://csrecall.vercel.app",
  ),
  title: {
    default: "CSRecall — Interactive CSE Learning Platform",
    template: "%s | CSRecall",
  },
  description:
    "Interactive CSE learning platform for Bangladeshi university students and fresh graduates — visual concepts, practice, revision, and interview preparation.",
  openGraph: {
    title: "CSRecall — Interactive CSE Learning Platform",
    description:
      "CS Concepts Made Visual. Understand Deeper. Recall Faster. Interactive CSE learning & interview preparation for Bangladeshi students and fresh graduates.",
    type: "website",
    siteName: "CSRecall",
    locale: "en_US",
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
    title: "CSRecall — Interactive CSE Learning Platform",
    description:
      "CS Concepts Made Visual. Understand Deeper. Recall Faster.",
    images: ["/logo.png"],
  },
  icons: {
    icon: [{ url: "/logo.svg", type: "image/svg+xml" }],
    apple: "/logo.png",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

function buildSearchIndex(): SearchEntry[] {
  const chapters = getAllChapters();
  const entries: SearchEntry[] = [];
  for (const ch of chapters) {
    const cleanTitle = stripLeadingEmoji(ch.title);
    entries.push({
      kind: "chapter",
      chapterId: ch.id,
      chapterNumber: ch.chapterNumber,
      title: cleanTitle,
      subtitle: `LVL ${String(ch.chapterNumber).padStart(2, "0")} · ${ch.estimatedMinutes} min`,
      href: `/chapter/${ch.id}?mode=learn`,
    });
    for (const topic of getLearnableTopics(ch)) {
      entries.push({
        kind: "topic",
        chapterId: ch.id,
        chapterNumber: ch.chapterNumber,
        title: topic.title,
        subtitle: `Ch ${String(ch.chapterNumber).padStart(2, "0")} · ${cleanTitle}`,
        href: `/chapter/${ch.id}?mode=learn#topic-${topic.id}`,
      });
    }
  }
  return entries;
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  const searchIndex = buildSearchIndex();

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${notoBengali.variable} scroll-smooth antialiased`}
    >
      <body className="min-h-screen w-full max-w-full overflow-x-hidden flex flex-col text-[var(--ink-body)] bg-[var(--canvas-bg)] relative selection:bg-[#2563EB] selection:text-white">
        <Providers>
          {/* Subtle GPU-friendly animated cyan background */}
          <ArcadeAmbientBg />

          {/* Sticky compact shrinking header + Ctrl/Cmd+K command palette */}
          <Navbar searchIndex={searchIndex} />

          {/* Page content */}
          <main className="flex-1 w-full">{children}</main>

          {/* Grounded full-width footer */}
          <Footer />
        </Providers>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
