import Link from "next/link";
import { Hero } from "@/components/hero";
import { ArrowUpRight, MoveRight, Factory, FlaskConical, Cog, Ship } from "lucide-react";
import { db } from "@/lib/db";
import { getSettings, safeImage, formatDate, siteUrl } from "@/lib/content";
import { ProductCard, JsonLd } from "@/components/content-ui";

export const metadata = { alternates: { canonical: "/" } };

export default async function HomePage() {
  const [s, products, solutions, articles] = await Promise.all([
    getSettings(),
    db.content.findMany({ where: { kind: "PRODUCT", published: true, featured: true }, include: { category: true }, orderBy: { sort: "asc" }, take: 3 }),
    db.content.findMany({ where: { kind: "SOLUTION", published: true }, orderBy: { sort: "asc" }, take: 4 }),
    db.content.findMany({ where: { kind: "ARTICLE", published: true }, orderBy: [{ featured: "desc" }, { publishedAt: "desc" }], take: 3 })
  ]);

  const industryIcons = [Cog, Factory, FlaskConical, Ship];
  const panels = [
    { label: "品牌概览", english: "Litehai Pressure Technology", title: s.heroTitle, description: s.heroDescription,
      image: safeImage(s.heroImage), href: "/products", action: "探索产品" },
    { label: "增压设备", english: "Pressure Boosters", title: s.boosterTitle,
      description: s.boosterDescription,
      image: safeImage(s.boosterImage), href: "/products?category=kqzyb", action: "查看增压泵" },
    { label: "压力测试", english: "Pressure Testing", title: s.testingTitle,
      description: s.testingDescription,
      image: safeImage(s.testingImage), href: "/products?category=qlcst", action: "查看测试台" }
  ];
  return <>
    <JsonLd data={{ "@context": "https://schema.org", "@type": "Organization", name: s.companyName, url: siteUrl(), telephone: s.phone, email: s.email, address: { "@type": "PostalAddress", addressLocality: "苏州", streetAddress: s.address, addressCountry: "CN" } }}/>
    <Hero panels={panels}/>
    <section className="industry-section" id="industries">
      <div className="container industry-grid">
        <div className="industry-copy">
          <span className="eyebrow-label" lang="en">Industry Applications</span>
          <h2>从您的行业出发，<br/><span>匹配压力方案。</span></h2>
          <p>工厂产线关注供气压力和流量，实验室更关心试件和测试条件。选择您的使用场景，了解选型前需要确认的参数。</p>
          <Link href="/solutions" className="button button-outline-light">全部行业应用 <ArrowUpRight size={18} aria-hidden/></Link>
        </div>
        <div className="industry-list">
          {solutions.map((item,i) => {
            const Icon = industryIcons[i % industryIcons.length];
            return <Link key={item.id} href={`/solutions/${item.slug}`}>
              <Icon size={30} strokeWidth={1.4} aria-hidden/>
              <div><h3>{item.title}</h3><p>{item.subtitle}</p></div>
              <ArrowUpRight size={21} aria-hidden/>
            </Link>;
          })}
        </div>
      </div>
    </section>
    <section className="section container featured">
      <div className="section-heading">
        <div><span className="eyebrow-label" lang="en">Products</span><h2>精选设备</h2></div>
        <Link href="/products" className="text-link">全部产品 <MoveRight size={19} aria-hidden/></Link>
      </div>
      <div className="product-grid">{products.map(p => <ProductCard key={p.id} product={p}/>)}</div>
      <div className="product-quicklinks">
        <span>常用分类</span>
        <Link href="/products?category=qtzyj">气体增压机</Link><Link href="/products?category=gyfj">高压阀件</Link>
        <Link href="/products?q=软管">超高压软管</Link><Link href="/products?q=压力表">压力仪表</Link>
        <Link href="/products?category=gysdb">高压工具 <MoveRight size={15} aria-hidden/></Link>
      </div>
    </section>
    <section className="service-band">
      <div className="section container process-section">
        <div>
          <span className="eyebrow-label" lang="en">Customer Portal</span>
          <h2>提交工况，<br/><span>跟进选型进度。</span></h2>
          <div className="showcase-actions">
            <Link href="/portal" className="button button-white">客户门户 <ArrowUpRight size={18} aria-hidden/></Link>
            <Link href="/register" className="text-link">注册账户 <MoveRight size={19} aria-hidden/></Link>
          </div>
        </div>
        <ol className="process-list">
          <li><span>01</span><div><h3>说明使用工况</h3><p>登录后提交咨询，填写工作介质、入口压力、目标压力、流量与测试对象。</p></div></li>
          <li><span>02</span><div><h3>确认设备需求</h3><p>与技术人员核对产品型号、控制方式、配套接口和定制要求。</p></div></li>
          <li><span>03</span><div><h3>查看回复与进度</h3><p>在客户门户中查阅咨询记录，补充工况信息，跟进方案。</p></div></li>
        </ol>
      </div>
    </section>
    <section className="section container">
      <div className="section-heading">
        <div><span className="eyebrow-label" lang="en">Insights</span><h2>技术与资讯</h2></div>
        <Link href="/resources" className="text-link">全部文章 <MoveRight size={19} aria-hidden/></Link>
      </div>
      <div className="article-list">{articles.map(a => <Link key={a.id} href={`/resources/${a.slug}`}>
        <span className="article-date">{formatDate(a.publishedAt)}</span>
        <div><span className="tiny muted">{a.subtitle || "技术资料"}</span><h3>{a.title}</h3><p>{a.summary}</p></div>
        <ArrowUpRight size={23} aria-hidden/>
      </Link>)}</div>
    </section>
  </>;
}
