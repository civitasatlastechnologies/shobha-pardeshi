// Marks all visible gallery works as featured so the home carousel shows them.
// Run once: node --env-file=.env scripts/mark-all-featured.mjs
import { PrismaClient } from "@prisma/client";
const db = new PrismaClient();
const result = await db.galleryWork.updateMany({
  where: { visible: true },
  data: { featured: true },
});
console.log(`Marked ${result.count} works as featured.`);
await db.$disconnect();
