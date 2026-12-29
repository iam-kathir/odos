import type { MetadataRoute } from "next";
import {
  getPublishedEpisodes,
  getPublishedStories,
} from "@/lib/data/publicQueries";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = (
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
  ).replace(/\/$/, "");

  const [episodes, stories] = await Promise.all([
    getPublishedEpisodes(),
    getPublishedStories(),
  ]);

  const staticEntries: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${baseUrl}/register`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/episodes`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.8,
    },
  ];

  const episodeEntries: MetadataRoute.Sitemap = episodes.map((ep) => ({
    url: `${baseUrl}/episodes/${ep.slug}`,
    lastModified: ep.updated_at || ep.published_at || new Date(),
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  const storyEntries: MetadataRoute.Sitemap = stories.map((story) => ({
    url: `${baseUrl}/stories/${story.slug}`,
    lastModified: story.updated_at || story.published_at || new Date(),
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  return [...staticEntries, ...episodeEntries, ...storyEntries];
}
