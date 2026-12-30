import fs from "fs";
import path from "path";
import matter from "gray-matter";
import type { MetadataRoute } from "next";
import { CITIES } from "@/lib/cities";
import { elskatt } from "@/content/elskatt";
import { stockholmISODate } from "@/lib/time";

// /elskatts lastmod beror på datum (elskatt(datum)), så sitemapen byggs om varje timme.
export const revalidate = 3600;

const BASE_URL = "https://www.elpris.ai";
const CONTENT_DIR = path.join(process.cwd(), "src/content/guider");

function getCityEntries(now: Date): MetadataRoute.Sitemap {
  return Object.values(CITIES).map((city) => ({
    url: `${BASE_URL}/elpris-idag/${city.slug}`,
    lastModified: now,
    changeFrequency: "hourly",
    priority: 0.9,
  }));
}

function getGuideEntries(): MetadataRoute.Sitemap {
  if (!fs.existsSync(CONTENT_DIR)) return [];

  const entries: MetadataRoute.Sitemap = [];

  for (const kategori of fs.readdirSync(CONTENT_DIR)) {
    const catPath = path.join(CONTENT_DIR, kategori);
    if (!fs.statSync(catPath).isDirectory()) continue;

    entries.push({
      url: `${BASE_URL}/guider/${kategori}`,
      changeFrequency: "weekly",
      priority: 0.7,
    });

    for (const file of fs.readdirSync(catPath)) {
      if (!file.endsWith(".mdx")) continue;
      const source = fs.readFileSync(path.join(catPath, file), "utf8");
      const { data } = matter(source);
      const lastmod = data.updatedAt || data.publishedAt;
      entries.push({
        url: `${BASE_URL}/guider/${kategori}/${data.slug}`,
        lastModified: lastmod ? new Date(lastmod) : undefined,
        changeFrequency: "monthly",
        priority: 0.7,
      });
    }
  }

  return entries;
}

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  return [
    {
      url: `${BASE_URL}/`,
      lastModified: now,
      changeFrequency: "hourly",
      priority: 1.0,
    },
    {
      url: `${BASE_URL}/elpris-idag`,
      lastModified: now,
      changeFrequency: "hourly",
      priority: 0.9,
    },
    ...getCityEntries(now),
    {
      url: `${BASE_URL}/elpris-imorgon`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/elpris-historik`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/elskatt`,
      lastModified: new Date(elskatt(stockholmISODate()).updated),
      changeFrequency: "weekly",
      priority: 0.8,
    },
    ...(process.env.NEXT_PUBLIC_GAMES_ENABLED === "true"
      ? [
          {
            url: `${BASE_URL}/elduellen`,
            lastModified: now,
            changeFrequency: "daily" as const,
            priority: 0.7,
          },
        ]
      : []),
    {
      url: `${BASE_URL}/elomrade`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/elomrade/se1`,
      lastModified: now,
      changeFrequency: "hourly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/elomrade/se2`,
      lastModified: now,
      changeFrequency: "hourly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/elomrade/se3`,
      lastModified: now,
      changeFrequency: "hourly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/elomrade/se4`,
      lastModified: now,
      changeFrequency: "hourly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/om-oss`,
      lastModified: new Date("2026-10-08"),
      changeFrequency: "yearly",
      priority: 0.5,
    },
    {
      url: `${BASE_URL}/integritetspolicy`,
      lastModified: new Date("2026-10-08"),
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${BASE_URL}/guider`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    ...getGuideEntries(),
  ];
}
