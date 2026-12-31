import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth";
import { RegisterForm } from "@/components/auth-forms";
export const metadata={title:"注册客户账户",robots:{index:false,follow:false}};
export default async function RegisterPage(){if(await getUser())redirect("/portal");return <section className="auth-section container"><div className="auth-intro"><span className="section-line"/><h1>从需求开始，<br/>把沟通继续下去。</h1><p>创建客户账户，集中管理您的设备咨询、技术回复和联系资料。</p><ul className="auth-benefits"><li>查看咨询状态与技术回复</li><li>按咨询主题持续补充工况</li><li>保存公司与联系资料</li></ul></div><div className="auth-form-panel"><h2>注册客户账户</h2><p>请使用便于业务联系的公司邮箱。</p><RegisterForm/></div></section>;}
