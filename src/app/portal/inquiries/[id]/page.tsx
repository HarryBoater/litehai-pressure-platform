import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { InquiryDetailView } from "@/components/inquiry-view";
export default async function MyInquiryDetail({params}:{params:Promise<{id:string}>}){const user=await requireUser();const {id}=await params;const inquiry=await db.inquiry.findFirst({where:{id,userId:user.id},include:{messages:{include:{user:{select:{name:true,role:true}}},orderBy:{createdAt:"asc"}}}});if(!inquiry)notFound();return <InquiryDetailView inquiry={inquiry}/>;}
