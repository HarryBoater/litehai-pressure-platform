import { mkdir, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { db } from "../src/lib/db";
import { getSettings } from "../src/lib/content";

const settings = await getSettings();
const [categories, products, solutions, articles, pages] = await Promise.all([
  db.category.findMany({ orderBy: { sort: "asc" } }),
  db.content.findMany({ where: { kind: "PRODUCT", published: true }, include: { category: true }, orderBy: [{ featured: "desc" }, { sort: "asc" }] }),
  db.content.findMany({ where: { kind: "SOLUTION", published: true }, orderBy: { sort: "asc" } }),
  db.content.findMany({ where: { kind: "ARTICLE", published: true }, orderBy: [{ featured: "desc" }, { publishedAt: "desc" }] }),
  db.content.findMany({ where: { kind: "PAGE", published: true }, orderBy: { sort: "asc" } }),
]);
const publicEntry = (item: { slug: string; title: string; subtitle: string; summary: string; body: string; image: string; model: string; specs: string; category?: { slug: string; name: string } | null; seoTitle: string; seoDescription: string; publishedAt: Date; sourceUrl?: string | null; featured?: boolean; sort: number }) => ({ slug: item.slug, title: item.title, subtitle: item.subtitle, summary: item.summary, body: item.body, image: item.image, model: item.model, specs: item.specs, category: item.category ?? null, seoTitle: item.seoTitle, seoDescription: item.seoDescription, publishedAt: item.publishedAt, sourceUrl: item.sourceUrl ?? null, featured: item.featured ?? false, sort: item.sort });

const output = fileURLToPath(new URL("../static-site/data/content.json", import.meta.url));
await mkdir(dirname(output), { recursive: true });
await writeFile(output, JSON.stringify({
  generatedAt: new Date().toISOString(),
  settings: { ...settings, email: settings.email, phone: settings.phone, address: settings.address },
  categories: categories.map(({ slug, name, description, sort }) => ({ slug, name, description, sort })),
  products: products.map(item => publicEntry({ ...item, category: item.category ? { slug: item.category.slug, name: item.category.name } : null })),
  solutions: solutions.map(item => publicEntry(item)),
  articles: articles.map(item => publicEntry(item)),
  pages: pages.map(item => publicEntry(item)),
}, null, 2) + "\n", "utf8");
console.log(`Exported ${products.length} products, ${solutions.length} solutions, ${articles.length} articles and ${pages.length} company pages.`);
