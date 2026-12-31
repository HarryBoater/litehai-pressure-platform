"use client";

import Link from "next/link";
import { useActionState } from "react";
import { inquiryAction, replyAction, statusAction } from "@/lib/actions/inquiries";
import { statuses } from "@/lib/constants";
import { Field, TextArea, SubmitButton, FormFeedback } from "./form-ui";
import type { FormState } from "@/lib/actions/auth";

const initial: FormState = {};
export function InquiryForm({ user, product = "" }: { user?: { name: string; company: string; email: string; phone: string } | null; product?: string }) {
  const [state, action] = useActionState(inquiryAction, initial);
  if (state.inquiryNumber) return <section className="inquiry-success" aria-live="polite"><span className="success-mark">✓</span><h2>您的需求已成功保存</h2><p>{state.success}</p><div className="inquiry-number"><span>咨询编号</span><strong>{state.inquiryNumber}</strong></div>{user ? <Link href="/portal" className="button button-red">前往客户门户查看</Link> : <><p>本次为访客咨询，技术人员会通过您留下的联系方式联系您。注册账户后提交的新咨询可在线跟进。</p><Link href="/register" className="button button-red">注册客户账户</Link></>}</section>;
  return <form action={action} className="form-stack"><div className="form-grid"><Field name="name" label="联系人" required defaultValue={user?.name} autoComplete="name" error={state.errors?.name}/><Field name="company" label="公司名称" required defaultValue={user?.company} autoComplete="organization" error={state.errors?.company}/><Field name="phone" label="联系电话" type="tel" required defaultValue={user?.phone} autoComplete="tel" error={state.errors?.phone}/><Field name="email" label="电子邮箱" type="email" required defaultValue={user?.email} readOnly={!!user} autoComplete="email" error={state.errors?.email}/></div><Field name="subject" label="咨询主题" required defaultValue={product ? `${product}选型咨询` : ""} placeholder="例如，为阀门产线选配耐压测试台…" error={state.errors?.subject}/><Field name="product" label="感兴趣的产品或型号" defaultValue={product} placeholder="例如，PU-80 压力测试台…"/><div className="form-grid"><Field name="medium" label="工作介质" placeholder="例如，水、空气、氮气…"/><Field name="pressure" label="目标压力与流量" placeholder="请注明数值和单位…"/></div><TextArea name="description" label="您的工况与需求" required rows={5} maxLength={8000} placeholder="请说明测试对象、入口压力、目标压力、流量、控制方式及计划使用时间…" error={state.errors?.description}/><div className="honeypot" aria-hidden="true"><label>网站<input name="website" tabIndex={-1} autoComplete="off"/></label></div><label className="check-field"><input type="checkbox" name="consent" required/><span>我同意按照<Link href="/privacy" target="_blank">《隐私政策》</Link>使用以上信息，以便联系和处理本次咨询。</span></label><FormFeedback state={state}/><SubmitButton>发送选型需求</SubmitButton><p className="muted tiny">技术方案及报价以双方确认的工况和书面文件为准。</p></form>;
}
export function ReplyForm({ inquiryId }: { inquiryId: string }) {
  const [state, action] = useActionState(replyAction, initial);
  return <form action={action} className="form-stack"><input type="hidden" name="inquiryId" value={inquiryId}/><TextArea name="body" label="补充信息与回复" required rows={4} maxLength={8000} placeholder="补充工况、确认参数或回复技术人员…"/><FormFeedback state={state}/><SubmitButton>发送消息</SubmitButton></form>;
}
export function StatusForm({ id, status }: { id: string; status: string }) {
  const [state, action] = useActionState(statusAction, initial);
  return <form action={action} key={`${id}-${status}`} className="form-stack"><input type="hidden" name="id" value={id}/><label className="field"><span>处理状态</span><select name="status" defaultValue={status}>{Object.entries(statuses).map(([value, label])=><option key={value} value={value}>{label}</option>)}</select></label><FormFeedback state={state}/><SubmitButton>更新咨询状态</SubmitButton></form>;
}
