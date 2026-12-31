import Link from "next/link";
import { ArrowUpRight, Cog, Factory, FlaskConical, Ship } from "lucide-react";
import { db } from "@/lib/db";
import { PageIntro } from "@/components/content-ui";
export const metadata={title:"行业应用与压力测试方案",description:"面向汽车零部件、工业制造、检测实验室和能源化工场景，提供增压设备与压力试验台选型咨询。",alternates:{canonical:"/solutions"}};
export default async function SolutionsPage(){const list=await db.content.findMany({where:{kind:"SOLUTION",published:true},orderBy:{sort:"asc"}});const icons=[Cog,Factory,FlaskConical,Ship];return <><PageIntro title="行业应用" description="从使用场景出发，厘清增压与测试设备的选型条件。"/><section className="container section solutions-grid">{list.map((s,i)=>{const Icon=icons[i%icons.length];return <Link href={`/solutions/${s.slug}`} className="solution-card" key={s.id}><Icon size={40} strokeWidth={1.2} aria-hidden="true"/><h2>{s.title}</h2><p className="solution-subtitle">{s.subtitle}</p><p>{s.summary}</p><span className="text-link">查看应用需求 <ArrowUpRight size={18} aria-hidden="true"/></span></Link>;})}</section></>;}
