"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.io = void 0;
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const dotenv_1 = __importDefault(require("dotenv"));
const http_1 = __importDefault(require("http"));
const path_1 = __importDefault(require("path"));
const socket_io_1 = require("socket.io");
const db_1 = require("./config/db");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const user_model_1 = __importDefault(require("./models/user.model"));
dotenv_1.default.config();
const seedDefaultAdmin = async () => {
    if (process.env.SEED_DEFAULT_ADMIN === "false")
        return;
    const email = process.env.DEFAULT_ADMIN_EMAIL || "admin@example.com";
    const password = process.env.DEFAULT_ADMIN_PASSWORD || "admin123";
    const exists = await user_model_1.default.findOne({ email });
    if (exists)
        return;
    const hash = await bcryptjs_1.default.hash(password, 10);
    await user_model_1.default.create({
        name: "Admin",
        email,
        password: hash,
        role: "admin",
        active: true
    });
    console.log(`✅ Seeded default admin: ${email}`);
};
(0, db_1.connectDB)()
    .then(seedDefaultAdmin)
    .catch((err) => {
    console.error("❌ Startup error:", err);
    process.exit(1);
});
const app = (0, express_1.default)();
app.use((0, cors_1.default)());
app.use(express_1.default.json());
// ROUTES
const user_routes_1 = __importDefault(require("./routes/user.routes"));
const task_routes_1 = __importDefault(require("./routes/task.routes"));
app.use("/api/users", user_routes_1.default);
app.use("/api/tasks", task_routes_1.default);
// Serve frontend (SPA) from ../frontend/dist when built
const frontendDist = path_1.default.join(__dirname, "..", "..", "frontend", "dist");
app.use(express_1.default.static(frontendDist));
app.get("*", (_, res) => res.sendFile(path_1.default.join(frontendDist, "index.html")));
const PORT = process.env.PORT || 4000;
// 🟢 HTTP server
const server = http_1.default.createServer(app);
// 🟢 SOCKET server — bütün frontend-lərə real-time siqnal göndərir
exports.io = new socket_io_1.Server(server, {
    cors: {
        origin: "*",
    },
});
exports.io.on("connection", (socket) => {
    console.log("🔌 Socket qoşuldu:", socket.id);
    socket.on("disconnect", () => {
        console.log("❌ Socket ayrıldı:", socket.id);
    });
});
const HOST = process.env.HOST || "0.0.0.0";
server.listen(Number(PORT), HOST, () => {
    console.log(`🚀 Server running on http://${HOST}:${PORT}`);
});
