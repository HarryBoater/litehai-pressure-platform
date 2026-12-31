import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { contentKinds } from "@/lib/constants";
import { ContentEditor } from "@/components/admin-forms";
export default async function NewContent({searchParams}:{searchParams:Promise<{kind?:string}>}){await requireAdmin();const p=await searchParams;const kind=p.kind&&p.kind in contentKinds?p.kind:"PRODUCT";const categories=await db.category.findMany({orderBy:{sort:"asc"}});return <><div className="dashboard-heading"><div><h1>添加{contentKinds[kind as keyof typeof contentKinds]}</h1><p>可先保存草稿，核对资料后再发布。</p></div></div><ContentEditor categories={categories} kind={kind}/></>;}
