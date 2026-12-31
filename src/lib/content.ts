// Content access layer for every server component. Each helper tries Prisma
// first (only when DATABASE_URL is configured) and returns the seed-equivalent
// fallback constants on any failure — including an absent client, connection
// errors and an empty (not yet seeded) database — so the site always renders.

import { getDb } from "@/src/lib/db";
import {
  fallbackGalleryWorks,
  fallbackMilestones,
  fallbackPressReleases,
  fallbackSettings,
  fallbackTestimonials,
  fallbackWorks,
  getFallbackSetting,
  type JourneyMilestoneData,
  type Locale,
  type PressReleaseData,
  type SiteSettingData,
  type TestimonialData,
  type WorkGalleryData,
  type WorkItemData,
} from "@/src/content/fallback";

export type {
  GalleryItemType,
  JourneyMilestoneData,
  Locale,
  MilestoneType,
  PressReleaseData,
  SiteSettingData,
  TestimonialData,
  WorkGalleryData,
  WorkGalleryMediaData,
  WorkItemData,
} from "@/src/content/fallback";

function resolveLocale(locale?: string): Locale {
  return locale === "mr" ? "mr" : "en";
}

async function fromDb<T>(query: (db: NonNullable<ReturnType<typeof getDb>>) => Promise<T[]>): Promise<T[] | null> {
  const db = getDb();
  if (!db) return null;
  try {
    const rows = await query(db);
    return rows.length > 0 ? rows : null;
  } catch {
    return null;
  }
}

export async function getSettings(): Promise<SiteSettingData[]> {
  const rows = await fromDb((db) => db.siteSettings.findMany({ orderBy: { key: "asc" } }));
  return rows ?? fallbackSettings;
}

export async function getWorks(): Promise<WorkItemData[]> {
  const rows = await fromDb((db) =>
    db.workItem.findMany({ orderBy: [{ order: "asc" }, { id: "asc" }] }),
  );
  return rows ?? fallbackWorks;
}

export async function getMilestones(): Promise<JourneyMilestoneData[]> {
  const rows = await fromDb((db) =>
    db.journeyMilestone.findMany({ orderBy: [{ order: "asc" }, { id: "asc" }] }),
  );
  return rows ?? fallbackMilestones;
}

export async function getGalleryWorks(): Promise<WorkGalleryData[]> {
  const rows = await fromDb((db) =>
    db.galleryWork.findMany({
      include: { media: { orderBy: [{ order: "asc" }, { id: "asc" }] } },
      orderBy: [{ order: "asc" }, { id: "asc" }],
    }),
  );
  return rows ?? fallbackGalleryWorks;
}

export async function getFeaturedWorks(): Promise<WorkGalleryData[]> {
  const rows = await fromDb((db) =>
    db.galleryWork.findMany({
      where: { featured: true, visible: true },
      include: { media: { orderBy: [{ order: "asc" }, { id: "asc" }] } },
      orderBy: [{ order: "asc" }, { id: "asc" }],
    }),
  );
  return rows ?? [];
}

export async function getTestimonials(): Promise<TestimonialData[]> {
  const rows = await fromDb((db) =>
    db.testimonial.findMany({ orderBy: [{ order: "asc" }, { id: "asc" }] }),
  );
  return rows ?? fallbackTestimonials;
}

export async function getSetting(key: string, locale?: string): Promise<string> {
  const resolved = resolveLocale(locale);
  const db = getDb();
  if (db) {
    try {
      const row = await db.siteSettings.findUnique({ where: { key } });
      if (row) return resolved === "mr" ? row.valueMr : row.valueEn;
    } catch {
      // fall through to the fallback constant below
    }
  }
  return getFallbackSetting(key, resolved);
}

export async function getPressReleases(): Promise<PressReleaseData[]> {
  const db = getDb();
  if (db) {
    try {
      const rows = await db.pressRelease.findMany({
        orderBy: [{ order: 'asc' }, { publishedAt: 'desc' }],
      });
      if (rows.length > 0) return rows as unknown as PressReleaseData[];
    } catch { /* fall through */ }
  }
  return fallbackPressReleases;
}
