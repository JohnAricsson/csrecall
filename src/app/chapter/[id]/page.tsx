import type { Metadata } from "next";
import { auth } from "@/auth";
import { getChapterById, getAllChapters } from "@/lib/chapters";
import { getChapterChallenges } from "@/data/challenges";
import { stripLeadingEmoji } from "@/lib/topicUtils";
import { notFound } from "next/navigation";
import { ChapterArena } from "@/components/chapter/ChapterArena";

const SITE_URL = "https://www.csrecall.xyz";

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

  const cleanTitle = stripLeadingEmoji(chapter.title);
  const fullTitle = `Chapter ${chapter.chapterNumber}: ${cleanTitle}`;
  const flashcardCount = chapter.sections.reduce(
    (sum, s) =>
      sum + s.topics.reduce((tSum, t) => tSum + (t.flashcards?.length ?? 0), 0),
    0,
  );
  const trapCount = chapter.sections.reduce(
    (sum, s) =>
      sum + s.topics.reduce((tSum, t) => tSum + (t.traps?.length ?? 0), 0),
    0,
  );
  const description = `${chapter.description} — Free bilingual CSE study notes, ${flashcardCount} flashcards, and ${trapCount} interview traps on CSRecall.`;
  const canonicalPath = `/chapter/${chapter.id}`;

  return {
    title: fullTitle,
    description,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      title: `${fullTitle} | CSRecall`,
      description,
      url: `${SITE_URL}${canonicalPath}`,
      type: "article",
      siteName: "CSRecall",
      images: [
        {
          url: "/logo.png",
          width: 512,
          height: 512,
          alt: `${fullTitle} — CSRecall`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${fullTitle} | CSRecall`,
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
