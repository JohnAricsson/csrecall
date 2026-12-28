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

const SITE_URL = "https://www.csrecall.xyz";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "CSRecall — Free Interactive CSE Learning & Interview Prep",
    template: "%s | CSRecall",
  },
  description:
    "Free interactive CSE learning platform for Bangladeshi university students and fresh graduates — visual CS concepts, flashcards, and interview traps across all 12 core chapters in Bangla & English.",
  keywords: [
    "CSRecall",
    "CSE interview preparation Bangladesh",
    "Computer Science concepts Bangla",
    "free CSE learning platform",
    "Data Structures and Algorithms Bangla",
    "OOP interview questions Bangladesh",
    "DBMS Operating System Computer Networks",
    "fresher software engineer interview Bangladesh",
    "সিএসই ইন্টারভিউ প্রস্তুতি",
    "কম্পিউটার সায়েন্স বাংলা নোটস",
    "ডেটা স্ট্রাকচার অ্যালগরিদম",
    "ওওপি ইন্টারভিউ প্রশ্ন",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    url: SITE_URL,
    title: "CSRecall — Free Interactive CSE Learning & Interview Prep",
    description:
      "CS Concepts Made Visual. Understand Deeper. Recall Faster. 100% free interactive CSE learning, flashcards, and interview traps in Bangla & English.",
    type: "website",
    siteName: "CSRecall",
    locale: "en_US",
    alternateLocale: ["bn_BD"],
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
    title: "CSRecall — Free Interactive CSE Learning & Interview Prep",
    description:
      "CS Concepts Made Visual. Understand Deeper. Recall Faster. All 12 core CSE chapters free.",
    images: ["/logo.png"],
  },
  icons: {
    icon: [{ url: "/logo.svg", type: "image/svg+xml" }],
    apple: "/logo.png",
  },
};

const SITE_JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: "CSRecall",
      description:
        "Free interactive CSE learning and technical interview preparation platform for Bangladeshi students and fresh graduates.",
      inLanguage: ["en", "bn"],
    },
    {
      "@type": "EducationalOrganization",
      "@id": `${SITE_URL}/#organization`,
      name: "CSRecall",
      url: SITE_URL,
      logo: `${SITE_URL}/logo.png`,
      sameAs: [
        "https://github.com/JohnAricsson",
        "https://www.linkedin.com/in/johnaricsson1/",
      ],
    },
  ],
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
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(SITE_JSON_LD) }}
        />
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
