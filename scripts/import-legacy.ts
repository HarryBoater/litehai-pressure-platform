import { load } from "./html";
import { mkdir, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import path from "node:path";
import sharp from "sharp";

const origin = "http://www.szlth.cn";
const root = process.cwd();
const snapshot = path.join(root, "data", "legacy");
const images = path.join(root, "public", "images", "legacy");
await mkdir(snapshot, { recursive: true });
await mkdir(images, { recursive: true });
const failures: { url: string; error: string }[] = [];
const clean = (v: string) => v.replace(/\u00a0/g, " ").replace(/[ \t]+/g, " ").replace(/\n\s*\n\s*\n/g, "\n\n").trim();
async function page(url: string) {
  if (new URL(url).hostname !== "www.szlth.cn") throw new Error("Import restricted to the requested legacy website");
  const res = await fetch(url, { signal: AbortSignal.timeout(30_000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${url}`);
  const html = await res.text();
  const name = createHash("sha256").update(url).digest("hex").slice(0, 16);
  await writeFile(path.join(snapshot, `${name}.html`), html);
  return load(html);
}
async function image(url: string, name?: string) {
  try {
    const u = new URL(url, origin);
    if (u.hostname !== "www.szlth.cn" || !u.pathname.startsWith("/Upload/")) return "";
    const res = await fetch(u, { signal: AbortSignal.timeout(25_000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const bytes = Buffer.from(await res.arrayBuffer());
    const filename = name || `${createHash("sha256").update(u.href).digest("hex").slice(0, 16)}.webp`;
    await sharp(bytes, { limitInputPixels: 25_000_000 }).rotate().resize({ width: 1600, withoutEnlargement: true }).webp({ quality: 88 }).toFile(path.join(images, filename));
    return `/images/legacy/${filename}`;
  } catch (e) { failures.push({ url, error: String(e) }); return ""; }
}
type LegacyItem = { sourceUrl: string; title: string; model: string; categorySlug: string; image: string; summary: string; body: string; publishedAt: string; specs: { label: string; value: string }[] };
const items = new Map<string, LegacyItem>();
const categories: { slug: string; name: string; sourceUrl: string }[] = [];
const first = await page(`${origin}/index.php/product.html`);
first("#filter a").each((_, el) => { const a = first(el); const href = a.attr("href"); if (href) categories.push({ slug: href.split("/").pop()!.replace(".html", ""), name: clean(a.text()), sourceUrl: new URL(href, origin).href }); });
async function list(url: string, categorySlug = "") {
  const $ = await page(url);
  $("ul.cases > li").each((_, el) => {
    const li = $(el); const href = li.find("a[href*='.html']").first().attr("href");
    if (!href) return;
    const sourceUrl = new URL(href, origin).href;
    const existing = items.get(sourceUrl);
    if (existing) { if (categorySlug) existing.categorySlug = categorySlug; return; }
    const title = clean(li.find("strong").first().text() || li.find("img").attr("alt") || "");
    const model = clean(li.clone().children("p").remove().end().text()).split("产品型号：")[1]?.trim() || title.match(/(?:SY|PU|SP|SF|SU|HX|SX|STK)[-\w.]+/i)?.[0] || "";
    items.set(sourceUrl, { sourceUrl, title, model, categorySlug, image: new URL(li.find("img").attr("src") || "/", origin).href, summary: clean(li.find("p").text()).slice(0, 300), body: "", publishedAt: "", specs: [] });
  });
}
for (let p = 1; p <= 4; p++) { await list(`${origin}/index.php/product.html?pagesize=20&p=${p}`); console.log(`Product list ${p}: ${items.size}`); }
for (const cat of categories) await list(cat.sourceUrl, cat.slug);
for (const [i, item] of Array.from(items.values()).entries()) {
  try {
    const $ = await page(item.sourceUrl);
    const detail = $("#detailed1, #detailed, .detailed, #content .content, .case_detail").first();
    const body = detail.length ? detail : $("#case");
    body.find("script, style, iframe, object, embed, form").remove();
    body.find("br").replaceWith("\n");
    body.find("p, div, tr, h2, h3, li").append("\n");
    body.find("td, th").append("  ");
    item.body = clean(body.text());
    item.body = item.body.replace(/上一篇[\s\S]*$/, "").replace(/下一篇[\s\S]*$/, "").trim();
    if (item.body.length > 25_000) item.body = item.body.slice(0, 25_000);
    let original = body.find("img[src*='/Upload/']").first().attr("src");
    if (!original) original = item.image;
    item.image = await image(new URL(original, origin).href) || await image(item.image);
    item.publishedAt = $(".time, .date").first().text().match(/20\d{2}-\d{2}-\d{2}/)?.[0] || "";
    item.summary = item.body.slice(0, 170).replace(/\n/g, " ") || item.summary;
    console.log(`${i + 1}/${items.size} ${item.title} (${item.body.length} characters)`);
  } catch (e) { failures.push({ url: item.sourceUrl, error: String(e) }); }
}
const articles: LegacyItem[] = [];
const news = await page(`${origin}/index.php/news.html`);
const newsLinks = new Map<string, string>();
news("a[href*='/companynews/'], a[href*='/industrytrends/']").each((_, el) => { const href = news(el).attr("href"); const title = clean(news(el).text()); if (href && title) newsLinks.set(new URL(href, origin).href, title); });
for (const [sourceUrl, title] of Array.from(newsLinks).slice(0, 12)) {
  try {
    const $ = await page(sourceUrl);
    const detail = $("#detailed1, #detailed, .detailed").first();
    detail.find("script, style, iframe").remove(); detail.find("br").replaceWith("\n"); detail.find("p, div, tr").append("\n");
    const body = clean(detail.text()).replace(/上一篇[\s\S]*$/, "").replace(/下一篇[\s\S]*$/, "").trim();
    const date = $("body").text().match(/20\d{2}-\d{2}-\d{2}/)?.[0] || "";
    const imageSrc = detail.find("img[src*='/Upload/']").first().attr("src");
    if (body.length > 20) articles.push({ sourceUrl, title, body: body.slice(0, 25000), summary: body.slice(0, 150).replace(/\n/g, " "), model: "", categorySlug: "", image: imageSrc ? await image(new URL(imageSrc, origin).href) : "", publishedAt: date, specs: [] });
  } catch (e) { failures.push({ url: sourceUrl, error: String(e) }); }
}
for (const name of ["aboutus", "contactus", "fw", "index"]) {
  try { await page(`${origin}/index.php/${name}.html`); } catch (e) { failures.push({ url: name, error: String(e) }); }
}
const result = { importedAt: new Date().toISOString(), origin, categories, products: Array.from(items.values()), articles, failures };
await writeFile(path.join(root, "data", "legacy-content.json"), JSON.stringify(result, null, 2));
console.log(JSON.stringify({ products: items.size, articles: articles.length, categories: categories.length, failures: failures.length }));
