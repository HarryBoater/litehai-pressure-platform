import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/content";
export const dynamic = "force-dynamic";
export default function robots():MetadataRoute.Robots{return{rules:process.env.SITE_INDEXABLE==="true"?{userAgent:"*",allow:"/",disallow:["/admin","/portal","/login","/register","/api/","/*?q="]}:{userAgent:"*",disallow:"/"},sitemap:`${siteUrl()}/sitemap.xml`};}
