import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, ChevronRight, PackageSearch } from "lucide-react";
import type { Content, Category } from "@prisma/client";
import { publicPath } from "@/lib/constants";
import { safeImage } from "@/lib/content";

export function Breadcrumb({ items }: { items: { name: string; href?: string }[] }) {
  return <nav className="breadcrumbs" aria-label="面包屑"><Link href="/">首页</Link>{items.map((item, i) => <span key={i}><ChevronRight size={12} aria-hidden="true"/>{item.href ? <Link href={item.href}>{item.name}</Link> : <span aria-current="page">{item.name}</span>}</span>)}</nav>;
}
export function PageIntro({ title, description, children }: { title: string; description: string; children?: React.ReactNode }) {
  return <div className="page-intro"><div className="container"><Breadcrumb items={[{ name: title }]}/><div className="page-intro-row"><div><h1>{title}</h1><p>{description}</p></div>{children}</div></div></div>;
}
export function ProductCard({ product: p }: { product: Content & { category?: Category | null } }) {
  return <Link href={publicPath(p.kind, p.slug)} className="product-card"><div className="product-image"><Image src={safeImage(p.image)} alt={p.title} width={600} height={450}/><span className="product-card-link"><ArrowUpRight size={19} aria-hidden="true"/></span></div><div className="product-card-body"><span className="muted tiny">{p.category?.name || "增压与测试设备"}</span><h3>{p.title}</h3><p>{p.model || p.subtitle || "按工况选型"}</p></div></Link>;
}
export function EmptyState({ title, description }: { title: string; description: string }) {
  return <div className="empty-state"><PackageSearch size={36} strokeWidth={1.3} aria-hidden="true"/><h2>{title}</h2><p>{description}</p><Link className="text-link" href="/contact">联系技术人员 <ArrowUpRight size={16} aria-hidden="true"/></Link></div>;
}
export function Prose({ body }: { body: string }) {
  return <div className="prose-content">{body.split(/\n\s*\n/).filter(Boolean).map((part, i) => <p key={i}>{part}</p>)}</div>;
}
export function JsonLd({ data }: { data: Record<string, unknown> }) { return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}/>; }
