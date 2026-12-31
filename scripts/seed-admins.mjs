import { PrismaClient } from "@prisma/client";
import { hashSync } from "bcryptjs";

const db = new PrismaClient();

const users = [
  { username: "sushant", password: "Sushant@2025",    role: "ADMIN" },
  { username: "om",      password: "Om@Ward13",        role: "ADMIN" },
  { username: "tanmay1", password: "Tanmay1#BJP",      role: "ADMIN" },
  { username: "tanmay2", password: "Tanmay2#BJP",      role: "ADMIN" },
  { username: "shobha",  password: "Shobha@Pardeshi1", role: "ADMIN" },
];

for (const u of users) {
  await db.user.upsert({
    where: { username: u.username },
    update: { passwordHash: hashSync(u.password, 10), role: u.role },
    create: { username: u.username, passwordHash: hashSync(u.password, 10), role: u.role },
  });
  console.log("✅ seeded:", u.username);
}

await db.$disconnect();
console.log("\n✅ All 5 admin users ready in Neon.");
