import type { MetadataRoute } from "next";
import { siteUrl } from "@/data/site";
import { getAllPosts } from "@/lib/posts";

export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getAllPosts();
  return [
    { url: siteUrl, lastModified: new Date(), changeFrequency: "monthly", priority: 1 },
    ...(posts.length
      ? [{ url: `${siteUrl}/blog`, lastModified: new Date(posts[0].date), changeFrequency: "weekly" as const, priority: 0.7 }]
      : []),
    ...posts.map((p) => ({
      url: `${siteUrl}/blog/${p.slug}`,
      lastModified: new Date(p.date),
      changeFrequency: "yearly" as const,
      priority: 0.5,
    })),
  ];
}
