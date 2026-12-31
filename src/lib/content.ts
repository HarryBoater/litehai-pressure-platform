import { cache } from "react";
import { db } from "./db";
import { defaultSettings, type SiteSettings } from "./constants";

export const getSettings = cache(async (): Promise<SiteSettings> => {
  const record = await db.setting.findUnique({ where: { key: "site" } });
  if (!record) return defaultSettings;
  try {
    const settings = { ...defaultSettings, ...JSON.parse(record.value) };
    // Replace only the previous bundled hero, preserving custom uploads.
    if (settings.heroImage === "/images/pressure-system.webp") settings.heroImage = defaultSettings.heroImage;
    return settings;
  } catch { return defaultSettings; }
});

export const getContent = cache(async (slug: string, kind: string) => db.content.findFirst({ where: { slug, kind, published: true }, include: { category: true } }));
export function parseSpecs(value: string): { label: string; value: string }[] {
  try {
    const data: unknown = JSON.parse(value);
    if (!Array.isArray(data)) return [];
    return data.filter((item): item is { label: string; value: string } => typeof item?.label === "string" && typeof item?.value === "string");
  } catch { return []; }
}
export function formatDate(date: Date | string) { return new Intl.DateTimeFormat("zh-CN", { year: "numeric", month: "2-digit", day: "2-digit", timeZone: "Asia/Shanghai" }).format(new Date(date)); }
export function safeImage(value: string) { return /^\/(images|uploads)\/[a-zA-Z0-9_./%()\-]+$/.test(value) && !value.includes("..") ? value : "/images/product-placeholder.svg"; }
export const siteUrl = () => process.env.SITE_URL || "http://localhost:3000";
