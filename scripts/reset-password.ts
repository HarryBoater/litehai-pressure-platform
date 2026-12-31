import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { hash } from "bcryptjs";
import { randomBytes } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
const db=new PrismaClient();
try{const email=process.argv[2]?.toLowerCase().trim();if(!email)throw new Error("Usage: npm run user:reset -- verified-user@company.com");const user=await db.user.findUnique({where:{email}});if(!user)throw new Error("Account does not exist");const password=randomBytes(18).toString("base64url");await db.$transaction([db.user.update({where:{id:user.id},data:{passwordHash:await hash(password,12)}}),db.session.deleteMany({where:{userId:user.id}})]);await mkdir(".local",{recursive:true});await writeFile(".local/password-reset.txt",`Account: ${email}\nTemporary password: ${password}\nVerify the requester's identity before sharing. Ask them to change it after signing in.\n`,{mode:0o600});console.log("Password reset. New credentials are in .local/password-reset.txt. All existing sessions revoked.");}finally{await db.$disconnect();}
