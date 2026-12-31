import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { InquiryDetailView } from "@/components/inquiry-view";
export default async function AdminInquiry({params}:{params:Promise<{id:string}>}){await requireAdmin();const {id}=await params;const inquiry=await db.inquiry.findUnique({where:{id},include:{messages:{include:{user:{select:{name:true,role:true}}},orderBy:{createdAt:"asc"}}}});if(!inquiry)notFound();return <InquiryDetailView inquiry={inquiry} admin/>;}
