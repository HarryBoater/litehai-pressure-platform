"use client";
import Link from "next/link";
export default function ErrorPage({reset}:{error:Error&{digest?:string};reset:()=>void}){return <main id="main-content" className="error-page"><h1>页面暂时未能加载</h1><p>请重试。如果问题持续存在，请通过公司公开电话联系我们。</p><button className="button button-red" onClick={()=>reset()}>重新加载</button><Link href="/" className="button button-outline">返回首页</Link></main>;}
