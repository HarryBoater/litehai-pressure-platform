import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getContent, getSettings } from "@/lib/content";
import { Breadcrumb, Prose } from "@/components/content-ui";
type Props={params:Promise<{slug:string}>};
export async function generateMetadata({params}:Props):Promise<Metadata>{const {slug}=await params;if(slug==="service")return{title:"选型与售后支持",alternates:{canonical:"/company/service"}};const p=await getContent(slug,"PAGE");return p?{title:p.seoTitle||p.title,description:p.seoDescription||p.summary,alternates:{canonical:`/company/${p.slug}`}}:{};}
export default async function CompanyDetail({params}:Props){const {slug}=await params;const s=await getSettings();const p=slug==="service"?{title:"选型与售后支持",body:s.service}:await getContent(slug,"PAGE");if(!p)notFound();return <div className="container"><Breadcrumb items={[{name:"关于力特海",href:"/company"},{name:p.title}]}/><article className="article-reading"><h1>{p.title}</h1><Prose body={p.body}/><div className="reading-cta"><h2>说明您的设备与工况</h2><p>已有设备请补充型号、使用条件与问题现象。咨询记录可在登录后的客户门户中持续跟进。</p><Link className="button button-red" href="/contact">提交咨询需求</Link></div></article></div>;}
