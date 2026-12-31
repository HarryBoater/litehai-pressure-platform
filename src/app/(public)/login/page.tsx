import Link from "next/link";
import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth";
import { LoginForm } from "@/components/auth-forms";
export const metadata={title:"登录客户门户",robots:{index:false,follow:false}};
export default async function LoginPage({searchParams}:{searchParams:Promise<{next?:string}>}){const user=await getUser();if(user)redirect(user.role==="ADMIN"?"/admin":"/portal");const {next}=await searchParams;return <section className="auth-section container"><div className="auth-intro"><span className="section-line"/><h1>每一次沟通，<br/>都有迹可循。</h1><p>在力特海客户门户，查看咨询进度、补充工况，持续跟进设备选型。</p><Link href="/products" className="text-link">先浏览产品中心 <span aria-hidden="true">↗</span></Link><div className="auth-diagram" aria-hidden="true"><span>工况需求</span><i/><span>技术评估</span><i/><span>方案沟通</span></div></div><div className="auth-form-panel"><h2>登录客户门户</h2><p>客户与管理员使用同一安全登录入口。</p><LoginForm next={next}/></div></section>;}
