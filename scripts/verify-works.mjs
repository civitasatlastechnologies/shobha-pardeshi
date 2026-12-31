// Post-migration sanity check: the Works gallery tables exist, hold rows and
// every work's media relationship survived the GalleryItem -> GalleryWork copy.
// Run with: node --env-file=.env scripts/verify-works.mjs
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const works = await prisma.$queryRaw`SELECT COUNT(*)::int AS n FROM "GalleryWork"`;
  const media = await prisma.$queryRaw`SELECT COUNT(*)::int AS n FROM "GalleryWorkMedia"`;
  const orphanMedia = await prisma.$queryRaw`
    SELECT COUNT(*)::int AS n
    FROM "GalleryWorkMedia" m
    LEFT JOIN "GalleryWork" w ON w."id" = m."workId"
    WHERE w."id" IS NULL`;

  const workCount = works[0]?.n ?? 0;
  const mediaCount = media[0]?.n ?? 0;
  const orphanCount = orphanMedia[0]?.n ?? 0;

  console.log(`GalleryWork rows: ${workCount}`);
  console.log(`GalleryWorkMedia rows: ${mediaCount}`);
  console.log(`Orphan media rows: ${orphanCount}`);

  if (mediaCount === 0 || workCount === 0) {
    console.error("FAIL: works tables are empty — the gallery data was not carried over.");
    process.exitCode = 1;
    return;
  }
  if (orphanCount !== 0) {
    console.error("FAIL: some GalleryWorkMedia rows reference a missing GalleryWork.");
    process.exitCode = 1;
    return;
  }
  console.log("works gallery data verified OK");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
