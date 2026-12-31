// Idempotent seed script: upserts the admin user and every content row from
// the shared fallback constants (src/content/fallback.ts), so database content
// and no-database fallback content stay identical. Run with `npm run db:seed`
// after configuring a live DATABASE_URL.

import { hashSync } from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import {
  fallbackGalleryWorks,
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
  const username = process.env.ADMIN_USERNAME?.toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!username || !password) {
    console.error(
      "ADMIN_USERNAME and ADMIN_PASSWORD must be set (no defaults) to seed the admin login user. See scripts/seed-admins.mjs for the named admin accounts.",
    );
    process.exit(1);
  }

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

  for (const work of fallbackGalleryWorks) {
    await prisma.galleryWork.upsert({
      where: { id: work.id },
      update: {
        titleEn: work.titleEn,
        titleMr: work.titleMr,
        captionEn: work.captionEn,
        captionMr: work.captionMr,
        descriptionEn: work.descriptionEn,
        descriptionMr: work.descriptionMr,
        date: work.date,
        featured: work.featured,
        order: work.order,
        visible: work.visible,
      },
      create: {
        id: work.id,
        titleEn: work.titleEn,
        titleMr: work.titleMr,
        captionEn: work.captionEn,
        captionMr: work.captionMr,
        descriptionEn: work.descriptionEn,
        descriptionMr: work.descriptionMr,
        date: work.date,
        featured: work.featured,
        order: work.order,
        visible: work.visible,
      },
    });

    for (const media of work.media) {
      await prisma.galleryWorkMedia.upsert({
        where: { id: media.id },
        update: {
          workId: work.id,
          type: media.type,
          url: media.url,
          captionEn: media.captionEn,
          captionMr: media.captionMr,
          order: media.order,
        },
        create: {
          id: media.id,
          workId: work.id,
          type: media.type,
          url: media.url,
          captionEn: media.captionEn,
          captionMr: media.captionMr,
          order: media.order,
        },
      });
    }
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
