import { PrismaClient } from "@prisma/client";
const db = new PrismaClient();
const rows = await db.galleryWork.findMany({
  include: { media: { select: { id: true, type: true, url: true } } }
});
for (const r of rows) {
  console.log(`id=${r.id} | title=${r.titleEn} | featured=${r.featured} | visible=${r.visible} | media=${r.media.length}`);
}
if (rows.length === 0) console.log("No gallery works in DB.");
await db.$disconnect();
