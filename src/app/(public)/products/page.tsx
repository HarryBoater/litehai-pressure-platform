import Link from "next/link";
import { Search, ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { PageIntro, ProductCard, EmptyState } from "@/components/content-ui";

type Props = { searchParams: Promise<{ category?: string; q?: string; page?: string }> };
export async function generateMetadata({ searchParams }: Props): Promise<Metadata> { const s = await searchParams; return { title: "产品中心｜增压泵、压力测试台与高压配件", alternates: { canonical: "/products" }, ...(s.q || s.category || s.page ? { robots: { index: false, follow: true } } : {}) }; }
export default async function ProductsPage({ searchParams }: Props) {
  const { category, q = "", page = "1" } = await searchParams;
  const currentPage = Math.max(1, Math.min(1000, parseInt(page) || 1));
  const query = q.trim().slice(0, 100);
  const where = { kind: "PRODUCT", published: true, ...(category ? { category: { slug: category } } : {}), ...(query ? { OR: [{ title: { contains: query } }, { model: { contains: query } }, { summary: { contains: query } }] } : {}) };
  const [categories, products, total, allTotal] = await Promise.all([db.category.findMany({ orderBy: { sort: "asc" }, include: { _count: { select: { contents: { where: { kind: "PRODUCT", published: true } } } } } }), db.content.findMany({ where, include: { category: true }, orderBy: [{ featured: "desc" }, { sort: "asc" }], skip: (currentPage - 1) * 12, take: 12 }), db.content.count({ where }), db.content.count({where:{kind:"PRODUCT",published:true}})]);
  const active = categories.find(c=>c.slug===category);
  const pageHref = (n: number) => { const p = new URLSearchParams(); if (category) p.set("category", category); if (query) p.set("q", query); p.set("page", String(n)); return `/products?${p}`; };
  return <><PageIntro title="产品中心" description="增压设备、压力测试系统与高压配套，按您的工况选型。"><Link href="/contact" className="button button-outline">需要选型支持 <ArrowUpRight size={18} aria-hidden="true"/></Link></PageIntro><section className="container section catalog-layout"><aside className="catalog-sidebar"><h2>产品分类</h2><Link className={!category ? "active" : ""} href="/products">全部产品<span>{allTotal}</span></Link>{categories.filter(c=>c._count.contents>0).map(c=><Link key={c.id} href={`/products?category=${c.slug}`} className={category===c.slug?"active":""}>{c.name}<span>{c._count.contents}</span></Link>)}<div className="sidebar-help"><h3>还不确定选什么？</h3><p>说明介质、压力与流量，我们协助您核对。</p><Link href="/contact">咨询技术人员 <ArrowUpRight size={16} aria-hidden="true"/></Link></div></aside><div className="catalog-main"><form className="search-form" method="get" action="/products">{category ? <input type="hidden" name="category" value={category}/> : null}<label className="sr-only" htmlFor="product-search">搜索产品名称或型号</label><Search size={19} aria-hidden="true"/><input id="product-search" name="q" defaultValue={query} placeholder="输入产品名称或型号，例如 PU-80…" autoComplete="off"/><button type="submit">搜索产品</button></form><div className="catalog-result"><h2>{active?.name || "全部产品"}</h2><span>{total} 项产品{query ? `，搜索“${query}”` : ""}</span></div>{products.length ? <div className="product-grid catalog-grid">{products.map(p=><ProductCard key={p.id} product={p}/>)}</div> : <EmptyState title="没有找到符合条件的产品" description="试试其他型号或名称，也可以直接提交您的工况需求。"/>}{total > 12 ? <nav className="pagination" aria-label="产品分页">{Array.from({ length: Math.ceil(total/12) },(_,i)=>i+1).map(n=><Link href={pageHref(n)} key={n} className={n===currentPage?"active":""} aria-current={n===currentPage?"page":undefined}>{n}</Link>)}</nav> : null}</div></section></>;
}
