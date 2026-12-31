// Idempotent seed script: upserts the admin user and every content row from
// the shared fallback constants (src/content/fallback.ts), so database content
// and no-database fallback content stay identical. Run with `npm run db:seed`
// after configuring a live DATABASE_URL.

import { hashSync } from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import {
  fallbackGalleryItems,
  fallbackMilestones,
  fallbackPressReleases,
  fallbackSettings,
  fallbackTestimonials,
  fallbackWorks,
} from "../src/content/fallback";

if (!process.env.DATABASE_URL) {
  console.error(
    "DATABASE_URL not configured — set a live PostgreSQL connection string before seeding.",
  );
  process.exit(1);
}

const prisma = new PrismaClient();

async function main() {
  const username = (process.env.ADMIN_USERNAME ?? "admin").toLowerCase();
  const password = process.env.ADMIN_PASSWORD ?? "ChangeMe#2025";

  await prisma.user.upsert({
    where: { username },
    update: { passwordHash: hashSync(password, 10), role: "ADMIN" },
    create: { username, passwordHash: hashSync(password, 10), role: "ADMIN" },
  });

  for (const setting of fallbackSettings) {
    await prisma.siteSettings.upsert({
      where: { key: setting.key },
      update: { valueEn: setting.valueEn, valueMr: setting.valueMr },
      create: { key: setting.key, valueEn: setting.valueEn, valueMr: setting.valueMr },
    });
  }

  for (const work of fallbackWorks) {
    await prisma.workItem.upsert({
      where: { id: work.id },
      update: {
        titleEn: work.titleEn,
        titleMr: work.titleMr,
        descriptionEn: work.descriptionEn,
        descriptionMr: work.descriptionMr,
        imageUrl: work.imageUrl,
        order: work.order,
        visible: work.visible,
      },
      create: { ...work },
    });
  }

  for (const milestone of fallbackMilestones) {
    await prisma.journeyMilestone.upsert({
      where: { id: milestone.id },
      update: {
        year: milestone.year,
        titleEn: milestone.titleEn,
        titleMr: milestone.titleMr,
        descriptionEn: milestone.descriptionEn,
        descriptionMr: milestone.descriptionMr,
        imageUrl: milestone.imageUrl,
        order: milestone.order,
        type: milestone.type,
      },
      create: { ...milestone },
    });
  }

  for (const item of fallbackGalleryItems) {
    await prisma.galleryItem.upsert({
      where: { id: item.id },
      update: {
        type: item.type,
        url: item.url,
        captionEn: item.captionEn,
        captionMr: item.captionMr,
        order: item.order,
        visible: item.visible,
      },
      create: { ...item },
    });
  }

  for (const testimonial of fallbackTestimonials) {
    await prisma.testimonial.upsert({
      where: { id: testimonial.id },
      update: {
        nameEn: testimonial.nameEn,
        nameMr: testimonial.nameMr,
        quoteEn: testimonial.quoteEn,
        quoteMr: testimonial.quoteMr,
        visible: testimonial.visible,
        order: testimonial.order,
      },
      create: { ...testimonial },
    });
  }

  for (const pr of fallbackPressReleases) {
    await prisma.pressRelease.upsert({
      where: { id: pr.id },
      update: {
        titleEn: pr.titleEn,
        titleMr: pr.titleMr,
        summaryEn: pr.summaryEn,
        summaryMr: pr.summaryMr,
        contentEn: pr.contentEn,
        contentMr: pr.contentMr,
        imageUrl: pr.imageUrl,
        sourceUrl: pr.sourceUrl,
        publishedAt: pr.publishedAt,
        visible: pr.visible,
        order: pr.order,
      },
      create: { ...pr },
    });
  }

  console.log("Seed complete: admin user and all content rows are up to date.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
