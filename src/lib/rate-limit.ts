import "server-only";
import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { db } from "./db";

export async function rateLimit(namespace: string, identity: string, limit: number, windowMs = 15 * 60_000) {
  const h = await headers();
  const ip = process.env.TRUST_PROXY === "true" ? (h.get("x-forwarded-for")?.split(",")[0].trim() || "unknown") : "local";
  const key = createHash("sha256").update(`${namespace}:${ip}:${identity}`).digest("hex");
  const now = new Date();
  return db.$transaction(async tx => {
    await tx.rateLimit.deleteMany({ where: { expiresAt: { lte: now } } });
    const record = await tx.rateLimit.upsert({ where: { key }, create: { key, count: 1, expiresAt: new Date(now.getTime() + windowMs) }, update: { count: { increment: 1 } } });
    return record.count <= limit;
  });
}
