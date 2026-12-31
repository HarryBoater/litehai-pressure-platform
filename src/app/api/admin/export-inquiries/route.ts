import { NextResponse } from "next/server";
import { getUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { statuses } from "@/lib/constants";
export const dynamic="force-dynamic";
const cell=(v:string)=>`"${(/^[=+\-@\t\r]/.test(v)?`'${v}`:v).replaceAll('"','""')}"`;
export async function GET(){const user=await getUser();if(user?.role!=="ADMIN")return NextResponse.json({error:"需要管理员权限。"},{status:403});const list=await db.inquiry.findMany({orderBy:{createdAt:"desc"},take:10000});const lines=[["咨询编号","主题","公司","联系人","电话","邮箱","产品","工作介质","目标压力","需求描述","状态","创建日期"],...list.map(i=>[i.number,i.subject,i.company,i.name,i.phone,i.email,i.product,i.medium,i.pressure,i.description,statuses[i.status as keyof typeof statuses]||i.status,i.createdAt.toISOString()])];await db.auditLog.create({data:{actorId:user.id,action:"导出咨询记录",target:String(list.length)}});return new NextResponse("\uFEFF"+lines.map(r=>r.map(cell).join(",")).join("\r\n"),{headers:{"Content-Type":"text/csv; charset=utf-8","Content-Disposition":`attachment; filename="litehai-inquiries-${new Date().toISOString().slice(0,10)}.csv"`,"Cache-Control":"no-store"}});}
