import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import { getContent, safeImage } from "@/lib/content";
import { Breadcrumb, Prose, ProductCard } from "@/components/content-ui";
import { db } from "@/lib/db";
type Props={params:Promise<{slug:string}>};
export async function generateMetadata({params}:Props):Promise<Metadata>{const {slug}=await params;const s=await getContent(slug,"SOLUTION");return s?{title:s.seoTitle||s.title,description:s.seoDescription||s.summary,alternates:{canonical:`/solutions/${s.slug}`}}:{};}
export default async function SolutionDetail({params}:Props){const {slug}=await params;const s=await getContent(slug,"SOLUTION");if(!s)notFound();const related=await db.content.findMany({where:{kind:"PRODUCT",published:true,featured:true},include:{category:true},take:3,orderBy:{sort:"asc"}});return <div className="container"><Breadcrumb items={[{name:"行业应用",href:"/solutions"},{name:s.title}]}/><header className="article-header"><span className="category-tag">{s.subtitle}</span><h1>{s.title}</h1><p>{s.summary}</p></header><div className="detail-content-layout"><article>{s.image?<Image className="article-cover" src={safeImage(s.image)} alt={s.title} width={1000} height={600}/>:null}<Prose body={s.body}/></article><aside className="detail-support"><h2>沟通您的应用需求</h2><p>说明试件、介质、压力及使用环境，协助我们核对设备方案。</p><Link href={`/contact?product=${encodeURIComponent(s.title)}`} className="button button-red">咨询应用方案 <ArrowUpRight size={17} aria-hidden="true"/></Link></aside></div><section className="section"><h2>相关增压与测试产品</h2><div className="product-grid">{related.map(p=><ProductCard key={p.id} product={p}/>)}</div></section></div>;}
