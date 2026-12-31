import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { getSettings } from "@/lib/content";
import { PageIntro, Prose } from "@/components/content-ui";
import { db } from "@/lib/db";
export const metadata={title:"关于我们｜苏州力特海增压科技有限公司",alternates:{canonical:"/company"}};
export default async function CompanyPage(){const [s,pages]=await Promise.all([getSettings(),db.content.findMany({where:{kind:"PAGE",published:true},orderBy:{sort:"asc"}})]);return <><PageIntro title="关于力特海" description="扎根苏州，专注工业增压设备与压力测试系统。"/><section className="container section company-grid"><div><span className="section-line"/><h2>{s.companyName}</h2><Prose body={s.about}/><Link href="/contact" className="button button-red">与我们取得联系 <ArrowUpRight size={17} aria-hidden="true"/></Link></div><div className="company-image"><Image src="/images/pressure-system.webp" alt="力特海压力测试设备" width={700} height={600}/><p>增压设备 / 压力测试系统 / 高压配套</p></div></section><section className="section section-soft"><div className="container company-services"><h2>围绕设备全流程，<br/>提供沟通与支持。</h2><div><h3>工况选型与非标需求</h3><p>从介质、压力、流量和试件出发，梳理常规设备或非标试验台需求。</p><h3>设备配套与售后咨询</h3><p>{s.service}</p><Link href="/company/service" className="text-link">了解选型与服务 <ArrowUpRight size={17} aria-hidden="true"/></Link>{pages.map(p=><p key={p.id}><Link className="text-link" href={`/company/${p.slug}`}>{p.title}<ArrowUpRight size={16} aria-hidden="true"/></Link></p>)}</div></div></section></>;}
