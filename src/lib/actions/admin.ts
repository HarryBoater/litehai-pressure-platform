"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { Prisma } from "@prisma/client";
import { requireAdmin } from "../auth";
import { db } from "../db";
import { contentKinds, defaultSettings, publicPath, type SiteSettings } from "../constants";
import { validSlug } from "../validation";
import { safeImage } from "../content";
import type { FormState } from "./auth";

export async function saveContentAction(_: FormState, form: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  const id = String(form.get("id") || "");
  const kind = String(form.get("kind") || "");
  const title = String(form.get("title") || "").trim();
  const slug = String(form.get("slug") || "").trim();
  if (!(Object.hasOwn(contentKinds, kind))) return { error: "内容类型无效。" };
  if (title.length < 2 || title.length > 180) return { error: "标题需为 2 至 180 个字。" };
  if (!validSlug(slug)) return { error: "网址标识仅支持小写英文字母、数字和连字符，最多 100 个字符。" };
  if (kind === "PAGE" && slug === "service") return { error: "service 为系统服务页，请在站点设置中维护选型与售后支持。" };
  const specsText = String(form.get("specsText") || "");
  const specs = specsText.split("\n").map(line => line.split(/[｜|]/)).filter(parts => parts.length >= 2).map(([label, ...value]) => ({ label: label.trim(), value: value.join(" | ").trim() }));
  if (specs.length > 60 || specs.some(s => s.label.length > 150 || s.value.length > 1000)) return { error: "参数表最多 60 行，每行名称最多 150 字、值最多 1000 字。" };
  const imageValue = String(form.get("image") || "");
  const image = imageValue ? safeImage(imageValue) : "";
  const dateValue = String(form.get("publishedAt") || "");
  const publishedAt = dateValue ? new Date(`${dateValue}T00:00:00+08:00`) : new Date();
  if (Number.isNaN(publishedAt.getTime())) return { error: "发布日期格式无效。" };
  const data = {
    kind, title, slug, subtitle: String(form.get("subtitle") || "").trim().slice(0, 200),
    summary: String(form.get("summary") || "").trim().slice(0, 1000),
    body: String(form.get("body") || "").trim().slice(0, 50000), image,
    model: String(form.get("model") || "").trim().slice(0, 100), specs: JSON.stringify(specs),
    categoryId: String(form.get("categoryId") || "") || null,
    published: form.get("published") === "on", featured: form.get("featured") === "on",
    sort: Math.min(10000, Math.max(-10000, Number(form.get("sort")) || 0)),
    seoTitle: String(form.get("seoTitle") || "").trim().slice(0, 180),
    seoDescription: String(form.get("seoDescription") || "").trim().slice(0, 500), publishedAt
  };
  if (data.categoryId && !(await db.category.findUnique({ where: { id: data.categoryId } }))) return { error: "所选产品分类不存在。" };
  const old = id ? await db.content.findUnique({ where: { id } }) : null;
  if (id && !old) return { error: "内容不存在，可能已被删除。" };
  let saved;
  try {
    saved = await db.content.upsert({ where: { id: id || "__new__" }, create: data, update: data });
    await db.auditLog.create({ data: { actorId: admin.id, action: id ? "编辑内容" : "创建内容", target: saved.id } });
  } catch (e) { if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") return { error: "网址标识已被使用，请换一个。" }; throw e; }
  revalidatePath("/", "layout");
  if (old) revalidatePath(publicPath(old.kind, old.slug));
  redirect(`/admin/content/${saved.id}?saved=1`);
}
export async function archiveContentAction(form: FormData) {
  const admin = await requireAdmin();
  const id = String(form.get("id") || "");
  await db.$transaction([db.content.update({ where: { id }, data: { published: false, featured: false } }), db.auditLog.create({ data: { actorId: admin.id, action: "下架内容", target: id } })]);
  revalidatePath("/", "layout");
}
export async function saveSettingsAction(_: FormState, form: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  const data = { ...defaultSettings };
  for (const key of Object.keys(defaultSettings) as (keyof SiteSettings)[]) data[key] = String(form.get(key) || "").trim().slice(0, key === "about" || key === "service" ? 10000 : 1000);
  if (!data.companyName || !data.heroTitle || !data.boosterTitle || !data.testingTitle || !data.phone || !data.email) return { error: "公司名称、首页标题、电话和邮箱不能为空。" };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) return { error: "请输入有效的联系邮箱。" };
  for (const key of ["heroImage", "boosterImage", "testingImage"] as const) {
    data[key] = safeImage(data[key] || defaultSettings[key]);
  }
  await db.$transaction([db.setting.upsert({ where: { key: "site" }, create: { key: "site", value: JSON.stringify(data) }, update: { value: JSON.stringify(data) } }), db.auditLog.create({ data: { actorId: admin.id, action: "更新站点设置", target: "site" } })]);
  revalidatePath("/", "layout");
  return { success: "站点设置已保存，前台内容已更新。" };
}
export async function saveCategoryAction(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const id = String(form.get("id") || ""); const name = String(form.get("name") || "").trim(); const slug = String(form.get("slug") || "").trim();
  if (name.length < 2 || name.length > 60 || !validSlug(slug)) return { error: "请填写 2 至 60 字的分类名称及有效的英文网址标识。" };
  const data = { name, slug, description: String(form.get("description") || "").slice(0, 500), sort: Number(form.get("sort")) || 0 };
  try { await db.category.upsert({ where: { id: id || "__new__" }, create: data, update: data }); }
  catch (e) { if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") return { error: "分类网址标识已存在。" }; throw e; }
  revalidatePath("/", "layout");
  return { success: "产品分类已保存。" };
}
export async function toggleUserAction(form: FormData) {
  const admin = await requireAdmin();
  const id = String(form.get("id") || "");
  const user = await db.user.findUnique({ where: { id } });
  if (!user || user.role === "ADMIN" || user.id === admin.id) return;
  await db.$transaction([db.user.update({ where: { id }, data: { disabled: !user.disabled } }), db.session.deleteMany({ where: { userId: id } }), db.auditLog.create({ data: { actorId: admin.id, action: user.disabled ? "启用客户账户" : "停用客户账户", target: id } })]);
  revalidatePath("/admin/users");
}
