"use server";

import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { db } from "../db";
import { getUser, requireUser, requireAdmin } from "../auth";
import { inquirySchema } from "../validation";
import { statuses } from "../constants";
import { rateLimit } from "../rate-limit";
import type { FormState } from "./auth";

export async function inquiryAction(_: FormState, form: FormData): Promise<FormState> {
  if (form.get("website")) return { error: "咨询未能提交，请清空网站字段后重试。" };
  const parsed = inquirySchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { errors: parsed.error.flatten().fieldErrors };
  if (!(await rateLimit("inquiry-email", parsed.data.email, 8, 60 * 60_000)) || !(await rateLimit("inquiry-global", "all", 60, 60 * 60_000))) return { error: "咨询提交过于频繁，请稍后重试或电话联系我们。" };
  const user = await getUser();
  const { consent: _consent, ...data } = parsed.data;
  const number = `LTH-${new Date().toISOString().slice(0, 10).replaceAll("-", "")}-${randomBytes(4).toString("hex").toUpperCase()}`;
  await db.inquiry.create({ data: { ...data, email: user?.email || data.email, userId: user?.id, number } });
  revalidatePath("/portal"); revalidatePath("/admin");
  return { success: "咨询已保存。您可以电话联系技术人员，并提供下方咨询编号。", inquiryNumber: number };
}
export async function replyAction(_: FormState, form: FormData): Promise<FormState> {
  const user = await requireUser();
  const id = String(form.get("inquiryId") || "");
  const body = String(form.get("body") || "").trim();
  if (body.length < 2 || body.length > 8000) return { error: "请填写 2 至 8000 字的沟通内容。" };
  const inquiry = await db.inquiry.findFirst({ where: { id, ...(user.role === "ADMIN" ? {} : { userId: user.id }) } });
  if (!inquiry) return { error: "咨询不存在或您没有访问权限。" };
  if (!(await rateLimit("reply", user.id, 40))) return { error: "发送过于频繁，请稍后重试。" };
  await db.message.create({ data: { inquiryId: id, userId: user.id, body } });
  await db.inquiry.update({ where: { id }, data: { updatedAt: new Date() } });
  revalidatePath(`/portal/inquiries/${id}`); revalidatePath(`/admin/inquiries/${id}`);
  return { success: "消息已发送，已保存到咨询记录。" };
}
export async function statusAction(_: FormState, form: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  const id = String(form.get("id") || "");
  const status = String(form.get("status") || "");
  if (!(Object.hasOwn(statuses, status))) return { error: "请选择有效的咨询状态。" };
  await db.$transaction([db.inquiry.update({ where: { id }, data: { status } }), db.auditLog.create({ data: { actorId: admin.id, action: "更新咨询状态", target: `${id}:${status}` } })]);
  revalidatePath("/admin"); revalidatePath("/portal");
  return { success: "咨询状态已更新。" };
}
