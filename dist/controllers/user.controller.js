"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.changeMyPassword = exports.createUserByAdmin = exports.setPassword = exports.toggleActive = exports.listUsers = exports.me = exports.login = exports.register = void 0;
const user_model_1 = __importDefault(require("../models/user.model"));
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
// ======================================================
// 🔐 REGISTER (MULTILANG)
// ======================================================
const register = async (req, res) => {
    try {
        const { name, email, password, role } = req.body;
        if (!name || !email || !password || !role)
            return res.status(400).json({ error: "error_missing_fields" });
        const exists = await user_model_1.default.findOne({ email });
        if (exists)
            return res.status(409).json({ error: "error_email_exists" });
        const hash = await bcryptjs_1.default.hash(password, 10);
        const user = await user_model_1.default.create({
            name,
            email,
            password: hash,
            role,
            active: true
        });
        const safe = user.toObject();
        delete safe.password;
        res.json(safe);
    }
    catch {
        res.status(500).json({ error: "error_registration_failed" });
    }
};
exports.register = register;
// ======================================================
// 🔐 LOGIN (MULTILANG)
// ======================================================
const login = async (req, res) => {
    const { email, password } = req.body;
    const user = await user_model_1.default.findOne({ email });
    if (!user)
        return res.status(404).json({ error: "error_user_not_found" });
    if (!user.active)
        return res.status(403).json({ error: "error_account_blocked" });
    const ok = await bcryptjs_1.default.compare(password, user.password);
    if (!ok)
        return res.status(401).json({ error: "error_wrong_password" });
    const token = jsonwebtoken_1.default.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "7d" });
    const safe = user.toObject();
    delete safe.password;
    res.json({ token, user: safe });
};
exports.login = login;
// ======================================================
// 👤 CURRENT USER
// ======================================================
const me = async (req, res) => {
    try {
        const userId = req.user.id;
        const user = await user_model_1.default.findById(userId).select("-password");
        if (!user)
            return res.status(404).json({ error: "error_user_not_found" });
        res.json(user);
    }
    catch {
        res.status(500).json({ error: "error_server" });
    }
};
exports.me = me;
// ======================================================
// 👥 LIST USERS
// ======================================================
const listUsers = async (req, res) => {
    try {
        const current = req.user;
        let users;
        if (current.role === "admin") {
            users = await user_model_1.default.find().select("-password").sort({ createdAt: -1 });
        }
        else if (current.role === "manager") {
            users = await user_model_1.default.find({ role: "operator", active: true })
                .select("-password")
                .sort({ createdAt: -1 });
        }
        else {
            return res.status(403).json({ error: "error_access_denied" });
        }
        res.json(users);
    }
    catch {
        res.status(500).json({ error: "error_server" });
    }
};
exports.listUsers = listUsers;
// ======================================================
// 🔄 TOGGLE ACTIVE
// ======================================================
const toggleActive = async (req, res) => {
    const { id } = req.params;
    const user = await user_model_1.default.findById(id);
    if (!user)
        return res.status(404).json({ error: "error_user_not_found" });
    user.active = !user.active;
    await user.save();
    const safe = user.toObject();
    delete safe.password;
    res.json(safe);
};
exports.toggleActive = toggleActive;
// ======================================================
// 🔐 ADMIN SET PASSWORD
// ======================================================
const setPassword = async (req, res) => {
    try {
        const { id } = req.params;
        const { password } = req.body;
        if (!password || !password.trim())
            return res.status(400).json({ error: "error_password_required" });
        const user = await user_model_1.default.findById(id);
        if (!user)
            return res.status(404).json({ error: "error_user_not_found" });
        const hash = await bcryptjs_1.default.hash(password, 10);
        user.password = hash;
        await user.save();
        res.json({ ok: true, message: "password_updated" });
    }
    catch {
        res.status(500).json({ error: "error_server" });
    }
};
exports.setPassword = setPassword;
// ======================================================
// 👑 ADMIN CREATE USER
// ======================================================
const createUserByAdmin = async (req, res) => {
    try {
        const { name, email, password, role } = req.body;
        if (!name || !email || !password || !role)
            return res.status(400).json({ error: "error_missing_fields" });
        const exists = await user_model_1.default.findOne({ email });
        if (exists)
            return res.status(409).json({ error: "error_email_exists" });
        const hash = await bcryptjs_1.default.hash(password, 10);
        const user = await user_model_1.default.create({
            name,
            email,
            password: hash,
            role,
            active: true
        });
        const safe = user.toObject();
        delete safe.password;
        res.status(201).json(safe);
    }
    catch {
        res.status(500).json({ error: "error_server" });
    }
};
exports.createUserByAdmin = createUserByAdmin;
// ======================================================
// 🔐 USER CHANGE OWN PASSWORD
// ======================================================
const changeMyPassword = async (req, res) => {
    try {
        const userId = req.user.id;
        const { password } = req.body;
        if (!password || !password.trim())
            return res.status(400).json({ error: "error_password_required" });
        const user = await user_model_1.default.findById(userId);
        if (!user)
            return res.status(404).json({ error: "error_user_not_found" });
        const hash = await bcryptjs_1.default.hash(password, 10);
        user.password = hash;
        await user.save();
        res.json({ ok: true, message: "password_changed" });
    }
    catch {
        res.status(500).json({ error: "error_server" });
    }
};
exports.changeMyPassword = changeMyPassword;
