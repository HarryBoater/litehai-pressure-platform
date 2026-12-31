import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { contentKinds } from "@/lib/constants";
import { ContentEditor } from "@/components/admin-forms";
export default async function EditContent({params,searchParams}:{params:Promise<{id:string}>;searchParams:Promise<{saved?:string}>}){await requireAdmin();const {id}=await params;const [content,categories,s]=await Promise.all([db.content.findUnique({where:{id}}),db.category.findMany({orderBy:{sort:"asc"}}),searchParams]);if(!content)notFound();return <><div className="dashboard-heading"><div><h1>编辑{contentKinds[content.kind as keyof typeof contentKinds]}</h1><p>发布状态、正文与搜索信息统一维护。</p></div></div>{s.saved?<div className="alert alert-success" role="status">内容已保存。</div>:null}<ContentEditor content={content} categories={categories}/></>;}
