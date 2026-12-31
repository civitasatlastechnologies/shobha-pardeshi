// Seeds the admin users into the database with bcrypt password hashes.
//
// Passwords are NEVER hardcoded: each user's password comes from the
// ADMIN_PASSWORD_<USERNAME> environment variable; when absent a strong random
// one is generated, seeded, and printed once to this console. Copy those
// values out of the terminal — they are not stored anywhere else.
//
// Usage: node --env-file=.env scripts/seed-admins.mjs

import { randomBytes } from "node:crypto";
import { PrismaClient } from "@prisma/client";
import { hashSync } from "bcryptjs";

const db = new PrismaClient();

const admins = [
  { username: "sushant", role: "ADMIN" },
  { username: "om", role: "SUPER" },
  { username: "tanmay1", role: "ADMIN" },
  { username: "tanmay2", role: "ADMIN" },
  { username: "shobha", role: "SUPER" },
];

function passwordFor(username) {
  const fromEnv = process.env[`ADMIN_PASSWORD_${username.toUpperCase()}`];
  return { value: fromEnv ?? randomBytes(9).toString("base64url"), fromEnv: Boolean(fromEnv) };
}

for (const admin of admins) {
  const { value, fromEnv } = passwordFor(admin.username);
  await db.user.upsert({
    where: { username: admin.username },
    update: { passwordHash: hashSync(value, 10), role: admin.role },
    create: { username: admin.username, passwordHash: hashSync(value, 10), role: admin.role },
  });
  console.log(`seeded: ${admin.username} (${admin.role}) password: ${value}${fromEnv ? " (from env)" : " (generated — save it now)"}`);
}

// Remove any leftover account created before credentials moved to the
// database, so no default-password user can ever sign in.
const keep = new Set(admins.map((a) => a.username));
const stale = await db.user.findMany({ select: { username: true } });
for (const user of stale) {
  if (!keep.has(user.username)) {
    await db.user.delete({ where: { username: user.username } });
    console.log(`removed stale admin user: ${user.username}`);
  }
}

await db.$disconnect();
console.log("\nAll admin users seeded with hashed passwords.");
