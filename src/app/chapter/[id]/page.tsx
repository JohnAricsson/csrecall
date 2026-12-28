import type { Metadata } from "next";
import { auth } from "@/auth";
import { getChapterById, getAllChapters } from "@/lib/chapters";
import { getChapterChallenges } from "@/data/challenges";
import { stripLeadingEmoji } from "@/lib/topicUtils";
import { notFound } from "next/navigation";
import { ChapterArena } from "@/components/chapter/ChapterArena";

const SITE_URL = "https://www.csrecall.xyz";

const CHAPTER_SEO: Record<number, { topic: string; description: string }> = {
  1: {
    topic: "Programming & OOP",
    description:
      "Revise variables, pointers, stack vs heap memory, recursion, Big-O complexity, and OOP pillars with visual notes, flashcards, and interview traps.",
  },
  2: {
    topic: "Data Structures, Graphs & Hashing",
    description:
      "Master arrays, linked lists, stacks, queues, trees, graphs, and hashing with memory maps, flashcards, quick challenges, and interview traps.",
  },
  3: {
    topic: "Algorithms",
    description:
      "Review searching, sorting, greedy algorithms, Dijkstra's shortest path, MST, and dynamic programming with visual notes, flashcards, and traps.",
  },
  4: {
    topic: "HTML, CSS & Tailwind CSS",
    description:
      "Prepare for frontend interviews covering semantic HTML, CSS box model, Flexbox, Grid, responsive design, and Tailwind CSS with flashcards and traps.",
  },
  5: {
    topic: "JavaScript Fundamentals",
    description:
      "Master JavaScript var/let/const, closures, prototypes, promises, async/await, and DOM manipulation with bilingual notes, flashcards, and traps.",
  },
  6: {
    topic: "MERN, React, Node.js & Next.js",
    description:
      "Revise React hooks, state vs props, Node.js, Express, MongoDB, Next.js, and REST API concepts with interactive notes, flashcards, and traps.",
  },
  7: {
    topic: "Computer Networks",
    description:
      "Study the OSI and TCP/IP models, DNS, HTTP/HTTPS, TCP vs UDP, status codes, cookies, and web auth with visual notes, flashcards, and interview traps.",
  },
  8: {
    topic: "AI, Data Science & Machine Learning",
    description:
      "Explore AI vs ML vs Deep Learning, supervised and unsupervised models, overfitting, and evaluation metrics with bilingual notes, flashcards, and traps.",
  },
  9: {
    topic: "Operating Systems",
    description:
      "Understand processes, threads, CPU scheduling, deadlocks, synchronization, and virtual memory with visual notes, flashcards, and interview traps.",
  },
  10: {
    topic: "Software Security",
    description:
      "Learn the CIA triad, SQL injection, XSS, CSRF, password hashing, and web defense best practices with bilingual notes, flashcards, and interview traps.",
  },
  11: {
    topic: "Software Engineering",
    description:
      "Revise SDLC models, Agile, Scrum, requirements engineering, testing levels, and Git workflows with interactive notes, flashcards, and interview traps.",
  },
  12: {
    topic: "DBMS & SQL",
    description:
      "Master relational databases, SQL queries, joins, keys, normalization, ACID transactions, and indexing with visual notes, flashcards, and interview traps.",
  },
};

// ─── Metadata & Static Params ────────────────────────────────────────────────

export async function generateStaticParams() {
  const chapters = getAllChapters();
  return chapters.map((chapter) => ({
    id: chapter.id,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const chapter = getChapterById(id);
  if (!chapter) {
    return { title: "Chapter Not Found" };
  }

  const seo = CHAPTER_SEO[chapter.chapterNumber];
  const topicTitle = seo?.topic ?? stripLeadingEmoji(chapter.title);
  const pageTitle = `${topicTitle} Interview Prep`;
  const fullTitle = `${pageTitle} | CSRecall`;
  const description =
    seo?.description ??
    `${chapter.description} — Interactive CSE notes, flashcards, and interview traps on CSRecall.`;
  const canonicalPath = `/chapter/${chapter.id}`;

  return {
    title: pageTitle,
    description,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      title: fullTitle,
      description,
      url: `${SITE_URL}${canonicalPath}`,
      type: "article",
      siteName: "CSRecall",
      images: [
        {
          url: "/logo.png",
          width: 512,
          height: 512,
          alt: `${topicTitle} Interview Prep — CSRecall`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: ["/logo.png"],
    },
  };
}

// ─── Page ─────────────────────────────────────────────────────────────────────

interface Props {
  params: Promise<{ id: string }>;
}

/**
 * Chapter Arena page — Server Component.
 * Resolves the dynamic [id] param, looks up the chapter from the static
 * JSON registry, and passes it to the client-side arena shell.
 */
export default async function ChapterPage({ params }: Props) {
  const { id } = await params;
  const chapter = getChapterById(id);

  if (!chapter) notFound();

  // Protect locked chapter (3–12) challenge & boss data on the server so it is
  // never serialized into the HTML/RSC payload or client bundle for guests.
  let canAccessChallenges = chapter.chapterNumber <= 2;
  if (!canAccessChallenges) {
    const session = await auth();
    canAccessChallenges = Boolean(session?.user);
  }
  const chapterChallenges = canAccessChallenges
    ? getChapterChallenges(chapter.id)
    : [];

  const cleanTitle = stripLeadingEmoji(chapter.title);
  const chapterJsonLd = {
    "@context": "https://schema.org",
    "@type": "LearningResource",
    name: `Chapter ${chapter.chapterNumber}: ${cleanTitle}`,
    description: chapter.description,
    url: `${SITE_URL}/chapter/${chapter.id}`,
    inLanguage: ["en", "bn"],
    isAccessibleForFree: true,
    educationalLevel: "University / Fresh Graduate CSE",
    learningResourceType: "Interactive Study Module, Flashcards, Interview Traps",
    timeRequired: `PT${chapter.estimatedMinutes}M`,
    provider: {
      "@type": "EducationalOrganization",
      name: "CSRecall",
      url: SITE_URL,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(chapterJsonLd) }}
      />
      <ChapterArena chapter={chapter} chapterChallenges={chapterChallenges} />
    </>
  );
}
