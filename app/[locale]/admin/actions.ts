"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import type { PrismaClient } from "@prisma/client";
import { getAdminSession } from "@/src/lib/custom-auth";
import { getDb } from "@/src/lib/db";

// Every admin mutation flows through this module. Each action verifies the
// NextAuth session (belt-and-braces alongside the middleware guard), writes
// through Prisma when DATABASE_URL is configured, revalidates the dynamic
// public pages and finally redirects back to the admin list.

function field(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

function optionalField(formData: FormData, name: string): string | null {
  const value = field(formData, name);
  return value === "" ? null : value;
}

function numberField(formData: FormData, name: string): number {
  const parsed = Number(field(formData, name));
  return Number.isFinite(parsed) ? parsed : 0;
}

function boolField(formData: FormData, name: string): boolean {
  return formData.get(name) === "on" || formData.get(name) === "true";
}

function localeField(formData: FormData): "en" | "mr" {
  return field(formData, "locale") === "mr" ? "mr" : "en";
}

function oneOf<T extends string>(value: string, allowed: readonly T[], fallback: T): T {
  return (allowed as readonly string[]).includes(value) ? (value as T) : fallback;
}

const MILESTONE_TYPES = ["LOSS", "WORK", "WIN", "ROLE"] as const;
const GALLERY_TYPES = ["PHOTO", "VIDEO"] as const;

async function requireAdmin() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");
}

async function run(
  formData: FormData,
  adminPath: string,
  mutate: (db: PrismaClient) => Promise<unknown>,
): Promise<never> {
  const locale = localeField(formData);
  const back = (query: string) => `/${locale}/admin/${adminPath}${query}`;

  await requireAdmin();

  const db = getDb();
  if (!db) redirect(back("?error=db"));

  try {
    await mutate(db);
  } catch {
    redirect(back("?error=db"));
  }

  revalidatePath(`/${locale}`);
  revalidatePath(`/${locale}/gallery`);
  revalidatePath(`/${locale}/journey`);
  revalidatePath(`/${locale}/contact`);
  revalidatePath(`/${locale}/press`);
  revalidatePath(`/${locale}/testimonials`);
  revalidatePath(`/${locale}/admin/${adminPath}`);
  redirect(back("?saved=1"));
}

// --- Site settings ---------------------------------------------------------

export async function saveSetting(formData: FormData) {
  await run(formData, "settings", async (db) => {
    const key = field(formData, "key");
    const valueEn = field(formData, "valueEn");
    const valueMr = field(formData, "valueMr");
    if (!key) return;
    await db.siteSettings.upsert({
      where: { key },
      update: { valueEn, valueMr },
      create: { key, valueEn, valueMr },
    });
  });
}

export async function deleteSetting(formData: FormData) {
  await run(formData, "settings", async (db) => {
    const key = field(formData, "key");
    if (!key) return;
    await db.siteSettings.delete({ where: { key } });
  });
}

// --- Works -----------------------------------------------------------------

export async function createWork(formData: FormData) {
  await run(formData, "works", async (db) => {
    await db.workItem.create({
      data: {
        titleEn: field(formData, "titleEn") || "Untitled",
        titleMr: field(formData, "titleMr") || "शीर्षक नाही",
        descriptionEn: field(formData, "descriptionEn"),
        descriptionMr: field(formData, "descriptionMr"),
        imageUrl: optionalField(formData, "imageUrl"),
        order: numberField(formData, "order"),
        visible: boolField(formData, "visible"),
      },
    });
  });
}

export async function updateWork(formData: FormData) {
  await run(formData, "works", async (db) => {
    const id = field(formData, "id");
    if (!id) return;
    await db.workItem.update({
      where: { id },
      data: {
        titleEn: field(formData, "titleEn"),
        titleMr: field(formData, "titleMr"),
        descriptionEn: field(formData, "descriptionEn"),
        descriptionMr: field(formData, "descriptionMr"),
        imageUrl: optionalField(formData, "imageUrl"),
        order: numberField(formData, "order"),
        visible: boolField(formData, "visible"),
      },
    });
  });
}

export async function deleteWork(formData: FormData) {
  await run(formData, "works", async (db) => {
    const id = field(formData, "id");
    if (!id) return;
    await db.workItem.delete({ where: { id } });
  });
}

// --- Testimonials ----------------------------------------------------------

export async function createTestimonial(formData: FormData) {
  await run(formData, "testimonials", async (db) => {
    await db.testimonial.create({
      data: {
        nameEn: field(formData, "nameEn") || "Resident",
        nameMr: field(formData, "nameMr") || "नागरिक",
        quoteEn: field(formData, "quoteEn"),
        quoteMr: field(formData, "quoteMr"),
        order: numberField(formData, "order"),
        visible: boolField(formData, "visible"),
        mediaUrl: optionalField(formData, "mediaUrl"),
        mediaType: optionalField(formData, "mediaType"),
      },
    });
  });
}

export async function updateTestimonial(formData: FormData) {
  await run(formData, "testimonials", async (db) => {
    const id = field(formData, "id");
    if (!id) return;
    await db.testimonial.update({
      where: { id },
      data: {
        nameEn: field(formData, "nameEn"),
        nameMr: field(formData, "nameMr"),
        quoteEn: field(formData, "quoteEn"),
        quoteMr: field(formData, "quoteMr"),
        order: numberField(formData, "order"),
        visible: boolField(formData, "visible"),
        mediaUrl: optionalField(formData, "mediaUrl"),
        mediaType: optionalField(formData, "mediaType"),
      },
    });
  });
}

export async function deleteTestimonial(formData: FormData) {
  await run(formData, "testimonials", async (db) => {
    const id = field(formData, "id");
    if (!id) return;
    await db.testimonial.delete({ where: { id } });
  });
}

// --- Journey milestones ----------------------------------------------------

export async function createMilestone(formData: FormData) {
  await run(formData, "journey", async (db) => {
    await db.journeyMilestone.create({
      data: {
        year: field(formData, "year") || "2025",
        titleEn: field(formData, "titleEn") || "Milestone",
        titleMr: field(formData, "titleMr") || "टप्पा",
        descriptionEn: field(formData, "descriptionEn"),
        descriptionMr: field(formData, "descriptionMr"),
        imageUrl: optionalField(formData, "imageUrl"),
        order: numberField(formData, "order"),
        type: oneOf(field(formData, "type"), MILESTONE_TYPES, "WORK"),
      },
    });
  });
}

export async function updateMilestone(formData: FormData) {
  await run(formData, "journey", async (db) => {
    const id = field(formData, "id");
    if (!id) return;
    await db.journeyMilestone.update({
      where: { id },
      data: {
        year: field(formData, "year"),
        titleEn: field(formData, "titleEn"),
        titleMr: field(formData, "titleMr"),
        descriptionEn: field(formData, "descriptionEn"),
        descriptionMr: field(formData, "descriptionMr"),
        imageUrl: optionalField(formData, "imageUrl"),
        order: numberField(formData, "order"),
        type: oneOf(field(formData, "type"), MILESTONE_TYPES, "WORK"),
      },
    });
  });
}

export async function deleteMilestone(formData: FormData) {
  await run(formData, "journey", async (db) => {
    const id = field(formData, "id");
    if (!id) return;
    await db.journeyMilestone.delete({ where: { id } });
  });
}

// --- Works gallery (multi-media works) --------------------------------------

type MediaPayload = {
  id?: string;
  type: string;
  url: string;
  captionEn?: string | null;
  captionMr?: string | null;
};

function parseMediaJson(formData: FormData): MediaPayload[] {
  const raw = field(formData, "mediaJson");
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (entry): entry is MediaPayload =>
        typeof entry === "object" &&
        entry !== null &&
        typeof (entry as MediaPayload).url === "string" &&
        (entry as MediaPayload).url !== "",
    );
  } catch {
    return [];
  }
}

function dateField(formData: FormData, name: string): Date | null {
  const value = field(formData, name);
  if (!value) return null;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

async function syncWorkMedia(
  db: PrismaClient,
  workId: string,
  media: MediaPayload[],
): Promise<void> {
  const keptIds = media
    .map((entry) => entry.id)
    .filter((id): id is string => typeof id === "string" && id !== "");

  await db.$transaction([
    db.galleryWorkMedia.deleteMany({
      where: {
        workId,
        ...(keptIds.length > 0 ? { id: { notIn: keptIds } } : {}),
      },
    }),
    ...media.map((entry, index) =>
      db.galleryWorkMedia.upsert({
        where: { id: entry.id ?? `__missing__-${index}` },
        update: {
          type: oneOf(entry.type, GALLERY_TYPES, "PHOTO"),
          url: entry.url,
          captionEn: entry.captionEn || null,
          captionMr: entry.captionMr || null,
          order: index,
        },
        create: {
          ...(entry.id ? { id: entry.id } : {}),
          workId,
          type: oneOf(entry.type, GALLERY_TYPES, "PHOTO"),
          url: entry.url,
          captionEn: entry.captionEn || null,
          captionMr: entry.captionMr || null,
          order: index,
        },
      }),
    ),
  ]);
}

export async function createGalleryWork(formData: FormData) {
  await run(formData, "gallery", async (db) => {
    const work = await db.galleryWork.create({
      data: {
        titleEn: field(formData, "titleEn") || "Untitled Work",
        titleMr: field(formData, "titleMr") || "काम",
        captionEn: optionalField(formData, "captionEn"),
        captionMr: optionalField(formData, "captionMr"),
        descriptionEn: optionalField(formData, "descriptionEn"),
        descriptionMr: optionalField(formData, "descriptionMr"),
        date: dateField(formData, "date"),
        order: numberField(formData, "order"),
        visible: boolField(formData, "visible"),
        featured: boolField(formData, "featured"),
      },
    });
    await syncWorkMedia(db, work.id, parseMediaJson(formData));
  });
}

export async function updateGalleryWork(formData: FormData) {
  await run(formData, "gallery", async (db) => {
    const id = field(formData, "id");
    if (!id) return;
    await db.galleryWork.update({
      where: { id },
      data: {
        titleEn: field(formData, "titleEn") || "Untitled Work",
        titleMr: field(formData, "titleMr") || "काम",
        captionEn: optionalField(formData, "captionEn"),
        captionMr: optionalField(formData, "captionMr"),
        descriptionEn: optionalField(formData, "descriptionEn"),
        descriptionMr: optionalField(formData, "descriptionMr"),
        date: dateField(formData, "date"),
        order: numberField(formData, "order"),
        visible: boolField(formData, "visible"),
        featured: boolField(formData, "featured"),
      },
    });
    await syncWorkMedia(db, id, parseMediaJson(formData));
  });
}

export async function deleteGalleryWork(formData: FormData) {
  await run(formData, "gallery", async (db) => {
    const id = field(formData, "id");
    if (!id) return;
    await db.galleryWork.delete({ where: { id } });
  });
}

// --- Press releases --------------------------------------------------------

export async function createPressRelease(formData: FormData) {
  await run(formData, "press", async (db) => {
    await db.pressRelease.create({
      data: {
        titleEn: field(formData, "titleEn") || "Untitled",
        titleMr: field(formData, "titleMr") || "शीर्षक नाही",
        summaryEn: field(formData, "summaryEn"),
        summaryMr: field(formData, "summaryMr"),
        contentEn: field(formData, "contentEn"),
        contentMr: field(formData, "contentMr"),
        imageUrl: optionalField(formData, "imageUrl"),
        sourceUrl: optionalField(formData, "sourceUrl"),
        publishedAt: new Date(field(formData, "publishedAt") || Date.now()),
        order: numberField(formData, "order"),
        visible: boolField(formData, "visible"),
      },
    });
  });
}

export async function updatePressRelease(formData: FormData) {
  await run(formData, "press", async (db) => {
    const id = field(formData, "id");
    if (!id) return;
    await db.pressRelease.update({
      where: { id },
      data: {
        titleEn: field(formData, "titleEn"),
        titleMr: field(formData, "titleMr"),
        summaryEn: field(formData, "summaryEn"),
        summaryMr: field(formData, "summaryMr"),
        contentEn: field(formData, "contentEn"),
        contentMr: field(formData, "contentMr"),
        imageUrl: optionalField(formData, "imageUrl"),
        sourceUrl: optionalField(formData, "sourceUrl"),
        publishedAt: new Date(field(formData, "publishedAt") || Date.now()),
        order: numberField(formData, "order"),
        visible: boolField(formData, "visible"),
      },
    });
  });
}

export async function deletePressRelease(formData: FormData) {
  await run(formData, "press", async (db) => {
    const id = field(formData, "id");
    if (!id) return;
    await db.pressRelease.delete({ where: { id } });
  });
}

// --- Contact submissions ---------------------------------------------------

export async function toggleSubmissionRead(formData: FormData) {
  await run(formData, "submissions", async (db) => {
    const id = field(formData, "id");
    if (!id) return;
    await db.contactSubmission.update({
      where: { id },
      data: { read: boolField(formData, "read") },
    });
  });
}

export async function deleteSubmission(formData: FormData) {
  await run(formData, "submissions", async (db) => {
    const id = field(formData, "id");
    if (!id) return;
    await db.contactSubmission.delete({ where: { id } });
  });
}
