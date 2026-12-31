import { readFile } from "node:fs/promises";
import path from "node:path";
export const dynamic="force-dynamic";
export async function GET(_:Request,{params}:{params:Promise<{name:string}>}){const{name}=await params;if(!/^[a-f0-9-]{36}\.webp$/.test(name))return new Response("Not found",{status:404});try{const directory=path.resolve(/*turbopackIgnore: true*/ process.env.UPLOAD_DIR||path.join(process.cwd(),"data","uploads"));const bytes=await readFile(/*turbopackIgnore: true*/ path.join(/*turbopackIgnore: true*/ directory,name));return new Response(bytes,{headers:{"Content-Type":"image/webp","Cache-Control":"public, max-age=31536000, immutable","X-Content-Type-Options":"nosniff"}});}catch{return new Response("Not found",{status:404});}}
