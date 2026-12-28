import fs from "node:fs";
import path from "node:path";
import type { MetadataRoute } from "next";
import { getAllChapters } from "@/lib/chapters";

const SITE_URL = "https://www.csrecall.xyz";
const FALLBACK_DATE = new Date("2026-12-28T00:00:00.000Z");

function getChapterLastModified(chapterNumber: number): Date {
  try {
    const filePath = path.join(
      process.cwd(),
      "src/data/chapters",
      `chapter-${chapterNumber}.json`,
    );
    return fs.statSync(filePath).mtime;
  } catch {
    return FALLBACK_DATE;
  }
}

export default function sitemap(): MetadataRoute.Sitemap {
  const chapters = getAllChapters();

  const chapterEntries: MetadataRoute.Sitemap = chapters.map((chapter) => ({
    url: `${SITE_URL}/chapter/${chapter.id}`,
    lastModified: getChapterLastModified(chapter.chapterNumber),
    changeFrequency: "weekly",
    priority: chapter.chapterNumber <= 2 ? 0.9 : 0.8,
  }));

  const latestModified = chapterEntries.reduce<Date>((latest, entry) => {
    const d =
      entry.lastModified instanceof Date
        ? entry.lastModified
        : entry.lastModified
          ? new Date(entry.lastModified)
          : FALLBACK_DATE;
    return d.getTime() > latest.getTime() ? d : latest;
  }, FALLBACK_DATE);

  const rootEntry: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      lastModified: latestModified,
      changeFrequency: "weekly",
      priority: 1,
    },
  ];

  return [...rootEntry, ...chapterEntries];
}
