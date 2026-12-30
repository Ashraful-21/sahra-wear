import type { MetadataRoute } from "next";
import { getSitemapEntities } from "@/features/catalog/lib/queries";
import { INFO_PAGES } from "@/features/info/lib/pages";
import { routing } from "@/i18n/routing";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const { categories, collections, products } = await getSitemapEntities();
  const entries: MetadataRoute.Sitemap = [];

  for (const locale of routing.locales) {
    entries.push({
      url: `${baseUrl}/${locale}`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1,
    });

    entries.push({
      url: `${baseUrl}/${locale}/contact`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.7,
    });

    for (const info of INFO_PAGES) {
      entries.push({
        url: `${baseUrl}/${locale}/info/${info.slug}`,
        lastModified: new Date(),
        changeFrequency: "monthly",
        priority: 0.5,
      });
    }

    for (const c of categories) {
      entries.push({
        url: `${baseUrl}/${locale}/category/${c.slug}`,
        lastModified: c.updatedAt,
        changeFrequency: "weekly",
        priority: 0.8,
      });
    }

    for (const col of collections) {
      entries.push({
        url: `${baseUrl}/${locale}/collections/${col.slug}`,
        lastModified: col.updatedAt,
        changeFrequency: "weekly",
        priority: 0.8,
      });
    }

    for (const p of products) {
      entries.push({
        url: `${baseUrl}/${locale}/product/${p.slug}`,
        lastModified: p.updatedAt,
        changeFrequency: "weekly",
        priority: 0.7,
      });
    }
  }

  return entries;
}
