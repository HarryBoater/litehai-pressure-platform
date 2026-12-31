import "dotenv/config";
import { mkdir, open } from "node:fs/promises";
import path from "node:path";
const url=process.env.LITEHAI_DATABASE_URL;
if(!url?.startsWith("file:"))throw new Error("Set LITEHAI_DATABASE_URL to a SQLite file: URL in .env");
const database=path.resolve("prisma",url.slice(5));
await mkdir(path.dirname(database),{recursive:true});
const handle=await open(database,"a");await handle.close();
console.log("SQLite file prepared");
