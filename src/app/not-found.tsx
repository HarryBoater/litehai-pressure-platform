import Link from "next/link";
export default function NotFound(){return <main id="main-content" className="error-page"><p className="muted">404</p><h1>没有找到这个页面</h1><p>内容可能已调整或暂未发布。您可以浏览产品中心，或联系技术人员。</p><Link className="button button-red" href="/products">浏览产品中心</Link><Link className="button button-outline" href="/">返回首页</Link></main>;}
