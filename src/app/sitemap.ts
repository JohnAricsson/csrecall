import type { MetadataRoute } from "next";
import { getAllChapters } from "@/lib/chapters";

const SITE_URL = "https://csrecall.xyz";

export default function sitemap(): MetadataRoute.Sitemap {
  const chapters = getAllChapters();
  const lastModified = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      lastModified,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${SITE_URL}/login`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.6,
    },
  ];

  const chapterRoutes: MetadataRoute.Sitemap = chapters.map((chapter) => ({
    url: `${SITE_URL}/chapter/${chapter.id}`,
    lastModified,
    changeFrequency: "weekly",
    priority: chapter.chapterNumber <= 2 ? 0.9 : 0.8,
  }));

  return [...staticRoutes, ...chapterRoutes];
}
