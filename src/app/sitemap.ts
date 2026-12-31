import type { MetadataRoute } from "next";
import { db } from "@/lib/db";
import { siteUrl } from "@/lib/content";
import { publicPath } from "@/lib/constants";
export const dynamic = "force-dynamic";
export default async function sitemap():Promise<MetadataRoute.Sitemap>{const base=siteUrl();const contents=await db.content.findMany({where:{published:true},select:{kind:true,slug:true,updatedAt:true}});return[...(["","/products","/solutions","/resources","/company","/company/service","/contact","/privacy","/terms"].map(p=>({url:`${base}${p}`,priority:p===""?1:.7}))),...contents.map(c=>({url:`${base}${publicPath(c.kind,c.slug)}`,lastModified:c.updatedAt,priority:c.kind==="PRODUCT"?.8:.6}))];}
