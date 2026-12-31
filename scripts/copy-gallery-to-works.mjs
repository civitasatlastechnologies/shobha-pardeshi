// One-shot, idempotent data migration: every legacy GalleryItem row becomes
// one GalleryWork row plus one GalleryWorkMedia row (same id / order / flags),
// so no gallery content is lost when the old table is dropped.
// Run with: node --env-file=.env scripts/copy-gallery-to-works.mjs
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const itemRows = await prisma.$queryRaw`SELECT COUNT(*)::int AS n FROM "GalleryItem"`;
  const before = itemRows[0]?.n ?? 0;
  console.log(`GalleryItem rows found: ${before}`);

  await prisma.$executeRaw`
    INSERT INTO "GalleryWork"
      ("id", "titleEn", "titleMr", "captionEn", "captionMr",
       "descriptionEn", "descriptionMr", "date", "featured", "order", "visible")
    SELECT
      "id",
      COALESCE(NULLIF("captionEn", ''), 'Gallery Work'),
      COALESCE(NULLIF("captionMr", ''), 'गॅलरी'),
      NULLIF("captionEn", ''),
      NULLIF("captionMr", ''),
      NULL, NULL, NULL,
      "featured", "order", "visible"
    FROM "GalleryItem"
    ON CONFLICT ("id") DO NOTHING`;

  await prisma.$executeRaw`
    INSERT INTO "GalleryWorkMedia"
      ("id", "workId", "type", "url", "captionEn", "captionMr", "order")
    SELECT
      'm-' || "id",
      "id",
      "type",
      "url",
      "captionEn",
      "captionMr",
      0
    FROM "GalleryItem"
    ON CONFLICT ("id") DO NOTHING`;

  const workRows = await prisma.$queryRaw`SELECT COUNT(*)::int AS n FROM "GalleryWork"`;
  const mediaRows = await prisma.$queryRaw`SELECT COUNT(*)::int AS n FROM "GalleryWorkMedia"`;
  console.log(`GalleryWork rows now: ${workRows[0]?.n ?? 0}`);
  console.log(`GalleryWorkMedia rows now: ${mediaRows[0]?.n ?? 0}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
