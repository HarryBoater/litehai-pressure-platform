import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import sharp from "sharp";
import { getUser } from "@/lib/auth";

export const runtime = "nodejs";
export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin || origin !== new URL(process.env.SITE_URL || request.url).origin) return NextResponse.json({ error: "请求来源校验失败。" }, { status: 403 });
  const user = await getUser();
  if (!user || user.role !== "ADMIN") return NextResponse.json({ error: "需要管理员权限。" }, { status: 403 });
  if (Number(request.headers.get("content-length")) > 6 * 1024 * 1024) return NextResponse.json({ error: "图片不可超过 5 MB。" }, { status: 413 });
  try {
    const reader = request.body?.getReader();
    if (!reader) return NextResponse.json({ error: "请选择图片文件。" }, { status: 400 });
    const chunks: Uint8Array[] = []; let length = 0;
    while (true) { const { done, value } = await reader.read(); if (done) break; length += value.byteLength; if (length > 6 * 1024 * 1024) { await reader.cancel(); return NextResponse.json({ error: "图片不可超过 5 MB。" }, { status: 413 }); } chunks.push(value); }
    const payload = Buffer.concat(chunks);
    const data = await new Request(request.url, { method: "POST", headers: { "content-type": request.headers.get("content-type") || "" }, body: payload }).formData(); const file = data.get("file");
    if (!(file instanceof File) || file.size > 5 * 1024 * 1024 || !["image/jpeg", "image/png", "image/webp"].includes(file.type)) return NextResponse.json({ error: "请选择 5 MB 以内的 JPG、PNG 或 WebP 图片。" }, { status: 400 });
    const bytes = Buffer.from(await file.arrayBuffer());
    const processor = sharp(bytes, { limitInputPixels: 25_000_000 });
    const meta = await processor.metadata();
    if (!["jpeg", "png", "webp"].includes(meta.format || "")) return NextResponse.json({ error: "图片实际格式不受支持。" }, { status: 400 });
    const buffer = await processor.rotate().resize({ width: 2000, withoutEnlargement: true }).webp({ quality: 85 }).toBuffer();
    const name = `${randomUUID()}.webp`;
    const directory = path.resolve(/*turbopackIgnore: true*/ process.env.UPLOAD_DIR || path.join(process.cwd(), "data", "uploads"));
    await mkdir(directory, { recursive: true });
    await writeFile(path.join(directory, name), buffer);
    return NextResponse.json({ url: `/uploads/${name}` });
  } catch { return NextResponse.json({ error: "图片无法读取，请重新导出为 JPG 或 PNG 后再试。" }, { status: 400 }); }
}
