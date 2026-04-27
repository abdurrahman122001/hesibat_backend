import dotenv from "dotenv"
dotenv.config()

export const connectDB = async () => {
  try {
    const { prisma } = await import("../lib/prisma")
    await prisma.$connect()
    console.log("✅ PostgreSQL connected")
  } catch (err) {
    console.error("❌ DB Error:", err)
    process.exit(1)
  }
}
