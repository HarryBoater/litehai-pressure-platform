import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import { getContent, formatDate, safeImage, siteUrl } from "@/lib/content";
import { Breadcrumb, Prose, JsonLd } from "@/components/content-ui";
import { db } from "@/lib/db";
type Props={params:Promise<{slug:string}>};
export async function generateMetadata({params}:Props):Promise<Metadata>{const {slug}=await params;const a=await getContent(slug,"ARTICLE");return a?{title:a.seoTitle||a.title,description:a.seoDescription||a.summary,alternates:{canonical:`/resources/${a.slug}`}}:{};}
export default async function ArticlePage({params}:Props){const {slug}=await params;const a=await getContent(slug,"ARTICLE");if(!a)notFound();const related=await db.content.findMany({where:{kind:"ARTICLE",published:true,id:{not:a.id}},orderBy:{publishedAt:"desc"},take:3});return <div className="container"><Breadcrumb items={[{name:"技术与资讯",href:"/resources"},{name:a.title}]}/><article className="article-reading"><header className="article-header"><span className="category-tag">{a.subtitle||"技术资料"}</span><h1>{a.title}</h1><p className="article-meta">{formatDate(a.publishedAt)}　力特海增压科技</p><p>{a.summary}</p></header>{a.image?<Image className="article-cover" src={safeImage(a.image)} alt={a.title} width={1000} height={600}/>:null}<Prose body={a.body}/>{a.sourceUrl?<p className="source-note">本文整理自原站历史技术资料，发布日期保留原始记录。历史参数、标准版本与联系方式请以当前书面确认为准。</p>:null}<div className="reading-cta"><h2>需要结合实际工况选型？</h2><p>提供介质、入口压力、目标压力与流量，进一步沟通设备需求。</p><Link href="/contact" className="button button-red">咨询技术人员 <ArrowUpRight size={17} aria-hidden="true"/></Link></div><h2>继续阅读</h2><ul className="related-links">{related.map(r=><li key={r.id}><Link href={`/resources/${r.slug}`}>{r.title}<ArrowUpRight size={16} aria-hidden="true"/></Link></li>)}</ul></article><JsonLd data={{"@context":"https://schema.org","@type":"Article",headline:a.title,datePublished:a.publishedAt.toISOString(),dateModified:a.updatedAt.toISOString(),author:{"@type":"Organization",name:"力特海增压科技"},mainEntityOfPage:`${siteUrl()}/resources/${a.slug}`}}/></div>;}
