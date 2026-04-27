/**
 * One-off script: create/update admin user after data was deleted.
 * Run from backend: node scripts/seed-admin.js
 */
require("dotenv").config({ path: require("path").join(__dirname, "..", ".env") });
const bcrypt = require("bcryptjs");
const { PrismaClient } = require("@prisma/client");

const EMAIL = "agayev.a@eradesign.us";
const PASSWORD = "@Year1997!@#";
const prisma = new PrismaClient();

async function run() {
  await prisma.$connect();
  const hash = await bcrypt.hash(PASSWORD, 10);
  await prisma.user.upsert({
    where: { email: EMAIL },
    update: {
      name: "Admin",
      email: EMAIL,
      password: hash,
      role: "admin",
      active: true,
    },
    create: {
        name: "Admin",
        email: EMAIL,
        password: hash,
        role: "admin",
        active: true,
    },
  });
  console.log("✅ Admin user created/updated:", EMAIL);
  await prisma.$disconnect();
  process.exit(0);
}

run().catch((err) => {
  console.error("❌ Error:", err);
  prisma.$disconnect().finally(() => process.exit(1));
});
