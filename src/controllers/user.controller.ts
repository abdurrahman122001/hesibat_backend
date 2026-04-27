import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../lib/prisma";

const userSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  active: true,
  createdAt: true,
  updatedAt: true
} as const

const serializeUser = (user: any) => ({
  ...user,
  _id: user.id
})

const normalizeEmail = (email: string) => email.trim().toLowerCase()

// ======================================================
// 🔐 REGISTER (MULTILANG)
// ======================================================
export const register = async (req: Request, res: Response) => {
  try {
    const { name, email, password, role } = req.body;
    const normalizedEmail = typeof email === "string" ? normalizeEmail(email) : ""

    if (!name || !email || !password || !role)
      return res.status(400).json({ error: "error_missing_fields" });

    const exists = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (exists)
      return res.status(409).json({ error: "error_email_exists" });

    const hash = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        name,
        email: normalizedEmail,
        password: hash,
        role,
        active: true
      },
      select: userSelect
    });

    res.json(serializeUser(user));
  } catch {
    res.status(500).json({ error: "error_registration_failed" });
  }
};

// ======================================================
// 🔐 LOGIN (MULTILANG)
// ======================================================
export const login = async (req: Request, res: Response) => {
  const { email, password } = req.body;
  const normalizedEmail = typeof email === "string" ? normalizeEmail(email) : ""

  const user = await prisma.user.findUnique({ where: { email: normalizedEmail } });
  if (!user)
    return res.status(404).json({ error: "error_user_not_found" });

  if (!user.active)
    return res.status(403).json({ error: "error_account_blocked" });

  const ok = await bcrypt.compare(password, user.password);
  if (!ok)
    return res.status(401).json({ error: "error_wrong_password" });

  const token = jwt.sign(
    { id: user.id, role: user.role },
    process.env.JWT_SECRET!,
    { expiresIn: "7d" }
  );

  const { password: _password, ...safe } = user;

  res.json({ token, user: serializeUser(safe) });
};

// ======================================================
// 👤 CURRENT USER
// ======================================================
export const me = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: userSelect
    });

    if (!user)
      return res.status(404).json({ error: "error_user_not_found" });

    res.json(serializeUser(user));
  } catch {
    res.status(500).json({ error: "error_server" });
  }
};

// ======================================================
// 👥 LIST USERS
// ======================================================
export const listUsers = async (req: Request, res: Response) => {
  try {
    const current = (req as any).user;
    let users;

    if (current.role === "admin") {
      users = await prisma.user.findMany({
        select: userSelect,
        orderBy: { createdAt: "desc" }
      });
    } else if (current.role === "manager") {
      users = await prisma.user.findMany({
        where: { role: "operator", active: true },
        select: userSelect,
        orderBy: { createdAt: "desc" }
      });
    } else {
      return res.status(403).json({ error: "error_access_denied" });
    }

    res.json(users.map(serializeUser));
  } catch {
    res.status(500).json({ error: "error_server" });
  }
};

// ======================================================
// 🔄 TOGGLE ACTIVE
// ======================================================
export const toggleActive = async (req: Request, res: Response) => {
  const { id } = req.params;

  const user = await prisma.user.findUnique({ where: { id } });
  if (!user)
    return res.status(404).json({ error: "error_user_not_found" });

  const safe = await prisma.user.update({
    where: { id },
    data: { active: !user.active },
    select: userSelect
  });

  res.json(serializeUser(safe));
};

// ======================================================
// 🔐 ADMIN SET PASSWORD
// ======================================================
export const setPassword = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { password } = req.body;

    if (!password || !password.trim())
      return res.status(400).json({ error: "error_password_required" });

    const user = await prisma.user.findUnique({ where: { id } });
    if (!user)
      return res.status(404).json({ error: "error_user_not_found" });

    const hash = await bcrypt.hash(password, 10);
    await prisma.user.update({
      where: { id },
      data: { password: hash }
    });

    res.json({ ok: true, message: "password_updated" });
  } catch {
    res.status(500).json({ error: "error_server" });
  }
};

// ======================================================
// 👑 ADMIN CREATE USER
// ======================================================
export const createUserByAdmin = async (req: Request, res: Response) => {
  try {
    const { name, email, password, role } = req.body;
    const normalizedEmail = typeof email === "string" ? normalizeEmail(email) : ""

    if (!name || !email || !password || !role)
      return res.status(400).json({ error: "error_missing_fields" });

    const exists = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (exists)
      return res.status(409).json({ error: "error_email_exists" });

    const hash = await bcrypt.hash(password, 10);

    const safe = await prisma.user.create({
      data: {
        name,
        email: normalizedEmail,
        password: hash,
        role,
        active: true
      },
      select: userSelect
    });

    res.status(201).json(serializeUser(safe));
  } catch {
    res.status(500).json({ error: "error_server" });
  }
};

// ======================================================
// 🔐 USER CHANGE OWN PASSWORD
// ======================================================
export const changeMyPassword = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const { password } = req.body;

    if (!password || !password.trim())
      return res.status(400).json({ error: "error_password_required" });

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user)
      return res.status(404).json({ error: "error_user_not_found" });

    const hash = await bcrypt.hash(password, 10);
    await prisma.user.update({
      where: { id: userId },
      data: { password: hash }
    });

    res.json({ ok: true, message: "password_changed" });
  } catch {
    res.status(500).json({ error: "error_server" });
  }
};
