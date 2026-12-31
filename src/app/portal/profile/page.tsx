import { requireUser } from "@/lib/auth";
import { ProfileForm, PasswordForm } from "@/components/auth-forms";
export default async function ProfilePage(){const user=await requireUser();return <><div className="dashboard-heading"><div><h1>账户设置</h1><p>更新联系资料与登录密码。</p></div></div><div className="settings-grid"><section className="panel"><h2>联系资料</h2><ProfileForm user={user}/></section><section className="panel"><h2>修改密码</h2><PasswordForm/></section></div></>;}
