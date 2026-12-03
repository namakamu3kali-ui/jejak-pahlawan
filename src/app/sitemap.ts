import type { MetadataRoute } from "next";
import { getArticles, getPublicHeroes } from "@/lib/db";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const { items: heroes } = getPublicHeroes();
  const articles = getArticles();

  const staticRoutes = ["", "/pahlawan", "/berita", "/arsip", "/kuis", "/toko"].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: route === "" ? 1 : 0.8,
  }));

  const heroRoutes = heroes.map((h) => ({
    url: `${baseUrl}/pahlawan/${h.slug}`,
    lastModified: new Date(),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  const articleRoutes = articles.map((a) => ({
    url: `${baseUrl}/berita/${a.slug}`,
    lastModified: new Date(a.publishedAt || Date.now()),
    changeFrequency: "monthly" as const,
    priority: 0.75,
  }));

  return [...staticRoutes, ...heroRoutes, ...articleRoutes];
}
