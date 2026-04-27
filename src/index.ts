import express from "express"
import cors from "cors"
import dotenv from "dotenv"
import http from "http"
import path from "path"
import { Server } from "socket.io"
import { connectDB } from "./config/db"

import bcrypt from "bcryptjs"
import { prisma } from "./lib/prisma"

dotenv.config()

const seedDefaultAdmin = async () => {
  if (process.env.SEED_DEFAULT_ADMIN === "false") return

  const email = process.env.DEFAULT_ADMIN_EMAIL || "admin@example.com"
  const password = process.env.DEFAULT_ADMIN_PASSWORD || "admin123"

  const exists = await prisma.user.findUnique({ where: { email } })
  if (exists) return

  const hash = await bcrypt.hash(password, 10)
  await prisma.user.create({
    data: {
      name: "Admin",
      email,
      password: hash,
      role: "admin",
      active: true
    }
  })

  console.log(`✅ Seeded default admin: ${email}`)
}

connectDB()
  .then(seedDefaultAdmin)
  .catch((err) => {
    console.error("❌ Startup error:", err)
    process.exit(1)
  })

const app = express()
app.use(cors())
app.use(express.json())

// ROUTES
import userRoutes from "./routes/user.routes"
import taskRoutes from "./routes/task.routes"

app.use("/api/users", userRoutes)
app.use("/api/tasks", taskRoutes)

// Serve frontend (SPA) from ../frontend/dist when built
const frontendDist = path.join(__dirname, "..", "..", "frontend", "dist")
app.use(express.static(frontendDist))
app.get("*", (_, res) => res.sendFile(path.join(frontendDist, "index.html")))

const PORT = process.env.PORT || 4000

// 🟢 HTTP server
const server = http.createServer(app)

// 🟢 SOCKET server — bütün frontend-lərə real-time siqnal göndərir
export const io = new Server(server, {
  cors: {
    origin: "*",
  },
})

io.on("connection", (socket) => {
  console.log("🔌 Socket qoşuldu:", socket.id)

  socket.on("disconnect", () => {
    console.log("❌ Socket ayrıldı:", socket.id)
  })
})

const HOST = process.env.HOST || "0.0.0.0"
server.listen(Number(PORT), HOST, () => {
  console.log(`🚀 Server running on http://${HOST}:${PORT}`)
})
