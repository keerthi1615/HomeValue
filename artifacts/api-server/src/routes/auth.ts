import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { db, usersTable } from "@workspace/db";
import {
  SignupBody,
  LoginBody,
  LoginResponse,
  GetMeResponse,
  LogoutResponse,
} from "@workspace/api-zod";
import {
  signSession,
  setSessionCookie,
  clearSessionCookie,
} from "../middlewares/auth";

const router: IRouter = Router();

function toUserDto(u: typeof usersTable.$inferSelect) {
  return {
    id: u.id,
    email: u.email,
    name: u.name,
    role: u.role as "user" | "admin",
    createdAt: u.createdAt.toISOString(),
  };
}

router.post("/auth/signup", async (req, res): Promise<void> => {
  const parsed = SignupBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { email, password, name, role } = parsed.data;

  if (password.length < 6) {
    res
      .status(400)
      .json({ error: "Password must be at least 6 characters long." });
    return;
  }

  const normalizedEmail = email.trim().toLowerCase();
  const existing = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.email, normalizedEmail));
  if (existing.length > 0) {
    res.status(409).json({ error: "An account with that email already exists." });
    return;
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const safeRole: "user" | "admin" = role === "admin" ? "admin" : "user";

  const [created] = await db
    .insert(usersTable)
    .values({
      email: normalizedEmail,
      passwordHash,
      name: name.trim(),
      role: safeRole,
    })
    .returning();

  if (!created) {
    res.status(500).json({ error: "Failed to create account." });
    return;
  }

  const dto = toUserDto(created);
  const token = signSession({
    userId: created.id,
    email: created.email,
    name: created.name,
    role: safeRole,
  });
  setSessionCookie(res, token);
  res.status(201).json(LoginResponse.parse(dto));
});

router.post("/auth/login", async (req, res): Promise<void> => {
  const parsed = LoginBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const normalizedEmail = parsed.data.email.trim().toLowerCase();

  const [user] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.email, normalizedEmail));
  if (!user) {
    res.status(401).json({ error: "Invalid email or password." });
    return;
  }

  const ok = await bcrypt.compare(parsed.data.password, user.passwordHash);
  if (!ok) {
    res.status(401).json({ error: "Invalid email or password." });
    return;
  }

  const dto = toUserDto(user);
  const token = signSession({
    userId: user.id,
    email: user.email,
    name: user.name,
    role: dto.role,
  });
  setSessionCookie(res, token);
  res.json(LoginResponse.parse(dto));
});

router.post("/auth/logout", async (_req, res): Promise<void> => {
  clearSessionCookie(res);
  res.json(LogoutResponse.parse({ ok: true }));
});

router.get("/auth/me", async (req, res): Promise<void> => {
  if (!req.user) {
    res.json(GetMeResponse.parse({ user: null }));
    return;
  }
  const [user] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.id, req.user.userId));
  if (!user) {
    clearSessionCookie(res);
    res.json(GetMeResponse.parse({ user: null }));
    return;
  }
  res.json(GetMeResponse.parse({ user: toUserDto(user) }));
});

export default router;
