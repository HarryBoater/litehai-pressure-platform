"use server";

import { compare, hash } from "bcryptjs";
import { redirect } from "next/navigation";
import { Prisma } from "@prisma/client";
import { db } from "../db";
import { createSession, destroySession, requireUser } from "../auth";
import { registerSchema, emailField, passwordField, localReturnPath } from "../validation";
import { rateLimit } from "../rate-limit";
import { revalidatePath } from "next/cache";

export type FormState = { error?: string; errors?: Record<string, string[]>; success?: string; inquiryNumber?: string };

export async function registerAction(_: FormState, form: FormData): Promise<FormState> {
  const parsed = registerSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { errors: parsed.error.flatten().fieldErrors };
  if (!(await rateLimit("register", "all", 15, 60 * 60_000))) return { error: "注册过于频繁，请一小时后重试或电话联系我们。" };
  const { password, consent: _consent, ...data } = parsed.data;
  let user;
  try { user = await db.user.create({ data: { ...data, passwordHash: await hash(password, 12) } }); }
  catch (e) { if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") return { error: "该邮箱已注册，请直接登录。" }; throw e; }
  await createSession(user.id);
  redirect("/portal");
}
export async function loginAction(_: FormState, form: FormData): Promise<FormState> {
  const parsed = emailField.safeParse(String(form.get("email") || "").trim());
  const password = String(form.get("password") || "");
  if (!parsed.success || !password || password.length > 128) return { error: "请填写有效的邮箱和密码。" };
  if (!(await rateLimit("login", parsed.data, 10)) || !(await rateLimit("login-global", "all", 100))) return { error: "尝试次数过多，请 15 分钟后重试。" };
  const user = await db.user.findUnique({ where: { email: parsed.data } });
  const valid = await compare(password, user?.passwordHash || "$2b$12$LQv3c1yqBWVHxkd0LHAkCOYRiDNGzYgN6Rn7IzGqQcW0v/V7qB9Tq");
  if (!user || !valid || user.disabled) return { error: "邮箱或密码不正确，请检查后重试。" };
  await createSession(user.id);
  redirect(user.role === "ADMIN" ? "/admin" : localReturnPath(form.get("next")));
}
export async function logoutAction() { await destroySession(); redirect("/"); }
export async function profileAction(_: FormState, form: FormData): Promise<FormState> {
  const user = await requireUser();
  const name = String(form.get("name") || "").trim();
  const company = String(form.get("company") || "").trim();
  const phone = String(form.get("phone") || "").trim();
  if (name.length < 2 || name.length > 60 || company.length < 2 || company.length > 150 || phone.length < 6 || phone.length > 30) return { error: "请完整填写姓名、公司和有效的联系电话。" };
  await db.user.update({ where: { id: user.id }, data: { name, company, phone } });
  revalidatePath("/portal");
  return { success: "联系资料已更新。" };
}
export async function passwordAction(_: FormState, form: FormData): Promise<FormState> {
  const current = await requireUser();
  if (!(await rateLimit("password", current.id, 8))) return { error: "尝试次数过多，请稍后重试。" };
  const parsed = passwordField.safeParse(form.get("password"));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const user = await db.user.findUniqueOrThrow({ where: { id: current.id } });
  if (!(await compare(String(form.get("currentPassword") || ""), user.passwordHash))) return { error: "当前密码不正确。" };
  await db.$transaction([db.user.update({ where: { id: user.id }, data: { passwordHash: await hash(parsed.data, 12) } }), db.session.deleteMany({ where: { userId: user.id } })]);
  await createSession(user.id);
  return { success: "密码已更新，其他设备已退出登录。" };
}
