"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, UserRound, Search, Menu, X } from "lucide-react";
import { Brand } from "./brand";

const links = [["/", "首页"], ["/products", "产品中心"], ["/solutions", "行业应用"], ["/resources", "技术与资讯"], ["/company", "关于力特海"]];

export function SiteHeader({ shortName, tagline }: { shortName: string; tagline: string }) {
  const path = usePathname();
  const [floating, setFloating] = useState(false);
  const [drawer, setDrawer] = useState<"search" | "menu" | null>(null);
  const search = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLButtonElement>(null);
  const header = useRef<HTMLElement>(null);
  const close = () => setDrawer(null);

  useEffect(() => {
    const scroll = () => setFloating(window.scrollY > 16);
    scroll();
    window.addEventListener("scroll", scroll, { passive: true });
    return () => window.removeEventListener("scroll", scroll);
  }, []);
  useEffect(() => {
    if (!drawer) return;
    const dismiss = (e: Event) => {
      if (e.target instanceof Node && !header.current?.contains(e.target)) close();
    };
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
    };
  }, [drawer]);

  const navigation = links.map(([href, label]) => <Link key={href} href={href}
    aria-current={path === href ? "page" : path.startsWith(href + "/") ? "location" : undefined}>{label}</Link>);

  return <header className="site-header" ref={header} data-clear={path === "/" && !floating && !drawer}
    onClick={e => { if (e.target instanceof Element && e.target.closest("a")) close(); }}
    onKeyDown={e => {
      if (e.key === "Escape" && drawer) {
        (drawer === "search" ? search : menu).current?.focus();
        close();
      }
    }}>
    <div className="main-nav">
      <Brand inverse shortName={shortName} tagline={tagline}/>
      <nav aria-label="主导航" className="desktop-nav">{navigation}</nav>
      <div className="nav-tools">
        <button ref={search} type="button" aria-label="搜索产品" aria-expanded={drawer === "search"}
          onClick={() => setDrawer(drawer === "search" ? null : "search")}>{drawer === "search" ? <X/> : <Search size={20}/>}</button>
        <Link href="/portal" className="portal-nav"><UserRound size={18} aria-hidden/>客户门户</Link>
        <Link href="/contact" className="button nav-cta">咨询选型<ArrowUpRight size={17} aria-hidden/></Link>
        <button ref={menu} type="button" className="menu-toggle" aria-label="导航菜单" aria-expanded={drawer === "menu"}
          onClick={() => setDrawer(drawer === "menu" ? null : "menu")}>{drawer === "menu" ? <X/> : <Menu/>}</button>
      </div>
    </div>
    {drawer === "menu" && <nav className="nav-panel" aria-label="移动导航">{navigation}<Link href="/portal">客户门户</Link><Link href="/register">注册账户</Link></nav>}
    {drawer === "search" && <div className="nav-panel"><form className="search-form" action="/products" method="get" role="search">
      <Search size={19} aria-hidden/><input type="search" name="q" aria-label="产品名称或型号" autoFocus required maxLength={100} placeholder="输入产品名称或型号…"/>
      <button type="submit">搜索产品</button>
    </form></div>}
  </header>;
}
