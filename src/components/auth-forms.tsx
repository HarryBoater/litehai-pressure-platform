"use client";

import Link from "next/link";
import { useActionState } from "react";
import { loginAction, registerAction, profileAction, passwordAction, type FormState } from "@/lib/actions/auth";
import { Field, FormFeedback, SubmitButton } from "./form-ui";

const initial: FormState = {};
export function LoginForm({ next }: { next?: string }) {
  const [state, action] = useActionState(loginAction, initial);
  return <form action={action} className="form-stack"><input type="hidden" name="next" value={next || "/portal"}/><Field name="email" label="电子邮箱" type="email" required autoComplete="username" placeholder="name@company.com…"/><Field name="password" label="密码" type="password" required autoComplete="current-password"/><FormFeedback state={state}/><SubmitButton className="button button-red button-full">登录账户</SubmitButton><p className="form-note">还没有账户？<Link href="/register">注册客户账户</Link></p><p className="muted tiny">忘记密码请通过公司公开联系电话核验身份后申请重置。</p></form>;
}
export function RegisterForm() {
  const [state, action] = useActionState(registerAction, initial);
  return <form action={action} className="form-stack"><div className="form-grid"><Field name="name" label="联系人" required autoComplete="name" error={state.errors?.name}/><Field name="phone" label="联系电话" type="tel" required autoComplete="tel" error={state.errors?.phone}/></div><Field name="company" label="公司名称" required autoComplete="organization" error={state.errors?.company}/><Field name="email" label="电子邮箱" type="email" required autoComplete="username" error={state.errors?.email}/><Field name="password" label="设置密码" type="password" required autoComplete="new-password" minLength={12} maxLength={64} hint="至少 12 位，建议混合使用字母、数字与符号。" error={state.errors?.password}/><label className="check-field"><input type="checkbox" name="consent" required/><span>我已阅读并同意<Link href="/privacy" target="_blank">《隐私政策》</Link>和<Link href="/terms" target="_blank">《服务条款》</Link>。</span></label><FormFeedback state={state}/><SubmitButton className="button button-red button-full">创建客户账户</SubmitButton><p className="form-note">已有账户？<Link href="/login">登录客户门户</Link></p></form>;
}
export function ProfileForm({ user }: { user: { name: string; company: string; phone: string; email: string } }) {
  const [state, action] = useActionState(profileAction, initial);
  return <form action={action} className="form-stack"><Field name="email" label="账户邮箱" type="email" defaultValue={user.email} readOnly hint="邮箱作为账户标识。如需更换，请联系管理员。"/><Field name="name" label="联系人" defaultValue={user.name} required autoComplete="name"/><Field name="company" label="公司名称" defaultValue={user.company} required autoComplete="organization"/><Field name="phone" label="联系电话" type="tel" defaultValue={user.phone} required autoComplete="tel"/><FormFeedback state={state}/><SubmitButton>保存联系资料</SubmitButton></form>;
}
export function PasswordForm() {
  const [state, action] = useActionState(passwordAction, initial);
  return <form action={action} className="form-stack"><Field name="currentPassword" label="当前密码" type="password" required autoComplete="current-password"/><Field name="password" label="新密码" type="password" required minLength={12} maxLength={64} autoComplete="new-password" hint="密码更新后，其他设备上的会话将失效。"/><FormFeedback state={state}/><SubmitButton>更新密码</SubmitButton></form>;
}
