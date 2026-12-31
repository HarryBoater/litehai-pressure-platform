import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { randomBytes, createHash } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { load } from "./html";
import assert from "node:assert/strict";

const db=new PrismaClient();
const base=process.env.TEST_BASE_URL||"http://localhost:3000";
const results:{name:string;passed:boolean;details?:unknown}[]=[];
const check=(name:string,condition:boolean,details?:unknown)=>{results.push({name,passed:condition,details});assert.ok(condition,`${name} ${JSON.stringify(details||"")}`);};
const get=(path:string,token?:string)=>fetch(new URL(path,base),{redirect:"manual",headers:token?{Cookie:`litehai_session=${token}`}:{}});
const suffix=randomBytes(5).toString("hex");
const users:string[]=[];
let inquiryId="",draftId="";
try{
 const sitemap=await get("/sitemap.xml"); const xml=await sitemap.text();
 const urls=[...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>new URL(m[1]).pathname);
 check("站点地图包含全部公开业务内容",urls.length>=97,urls.length);
 const pageResults=[]; const titles=new Set<string>();const extraLinks=new Set<string>();const imagePaths=new Set<string>();
 for(const path of urls){
  const response=await get(path);const html=await response.text();const $=load(html);const title=$("title").text();
  check(`公开页面 ${path}`,response.status===200,{status:response.status});
  check(`单个主标题 ${path}`,$("h1").length===1,$("h1").length);
  check(`页面标题 ${path}`,title.length>4);
  check(`规范网址 ${path}`,!!$('link[rel="canonical"]').attr("href"));
  check(`页面描述 ${path}`,!!$('meta[name="description"]').attr("content"));
  $('a[href]').each((_,node)=>{const href=$(node).attr('href');if(href?.startsWith('/')&&!href.startsWith('//')&&!/^\/(admin|portal|api)(\/|\?|$)/.test(href))extraLinks.add(href.split('#')[0]);});
  $('img[src]').each((_,node)=>{const src=$(node).attr('src');if(src?.startsWith('/'))imagePaths.add(src);});
  titles.add(title);pageResults.push({path,title,h1:$("h1").text()});
 }
 check("各公开页面标题独立",titles.size===urls.length,{unique:titles.size,total:urls.length});
 for(const href of extraLinks){if(urls.includes(href))continue;const r=await get(href);check(`内部链接 ${href}`,r.status===200,{status:r.status});}
 for(const src of imagePaths){const r=await get(src);check(`展示图片 ${src}`,r.status===200&&r.headers.get('content-type')?.startsWith('image/')===true,{status:r.status});}
 for(const path of ["/portal","/admin","/portal/inquiries"]){const r=await get(path);check(`匿名访问限制 ${path}`,r.status===307&&r.headers.get("location")==="/login");}
 check("匿名咨询导出禁止",(await get("/api/admin/export-inquiries")).status===403);
 const upload=await fetch(`${base}/api/uploads`,{method:"POST",headers:{Origin:base}});check("匿名上传禁止",upload.status===403);
 const badOrigin=await fetch(`${base}/api/uploads`,{method:"POST",headers:{Origin:"https://invalid.example"}});check("上传来源校验",badOrigin.status===403);
 for(const role of ["CUSTOMER","ADMIN"]){
  const user=await db.user.create({data:{email:`smoke-${role.toLowerCase()}-${suffix}@example.invalid`,name:"自动验收",company:"本地测试",role,passwordHash:"unusable-test-password"}});users.push(user.id);
 }
 const tokens=[];
 for(const userId of users){const token=randomBytes(32).toString("hex");await db.session.create({data:{id:createHash("sha256").update(token).digest("hex"),userId,expiresAt:new Date(Date.now()+60000)}});tokens.push(token);}
 const inquiry=await db.inquiry.create({data:{number:`TEST-${suffix}`,userId:users[1],subject:"权限隔离测试",name:"自动验收",company:"本地测试",email:"nobody@example.invalid",phone:"00000000",description:"权限隔离测试数据"}});inquiryId=inquiry.id;
 check("客户读取他人咨询返回404",(await get(`/portal/inquiries/${inquiry.id}`,tokens[0])).status===404);
 const adminRedirect=await get("/admin",tokens[0]);check("客户进入后台被重定向",adminRedirect.status===307&&adminRedirect.headers.get("location")==="/portal");
 check("客户无法导出咨询",(await get("/api/admin/export-inquiries",tokens[0])).status===403);
 check("管理员可以查看咨询",(await get(`/admin/inquiries/${inquiry.id}`,tokens[1])).status===200);
 const csv=await get("/api/admin/export-inquiries",tokens[1]);check("管理员导出CSV",csv.status===200&&csv.headers.get("content-type")?.includes("text/csv")===true);
 await db.user.update({where:{id:users[0]},data:{disabled:true}});
 check("停用账户会话立即失效",(await get("/portal",tokens[0])).status===307);
 const draft=await db.content.create({data:{kind:"ARTICLE",slug:`test-draft-${suffix}`,title:"未发布测试内容",published:false}});draftId=draft.id;
 check("草稿不公开",(await get(`/resources/${draft.slug}`)).status===404);
 check("新草稿不在站点地图",!(await (await get("/sitemap.xml")).text()).includes(draft.slug));
 await db.content.update({where:{id:draft.id},data:{published:true}});
 check("发布后站点地图立即更新",(await (await get("/sitemap.xml")).text()).includes(draft.slug));
 check("未知页面404",(await get("/does-not-exist")).status===404);
 check("未知旧网址410",(await get("/index.php/unknown/999999.html")).status===410);
 check("冲突型号旧网址410",(await get("/index.php/gyfj/1013.html")).status===410);
 const old=await get("/index.php/gqxx/871.html");check("旧产品301映射",old.status===301&&old.headers.get("location")?.endsWith("/products/pu-80-871")===true);
 const home=await get("/");check("安全响应头",home.headers.get("x-frame-options")==="DENY"&&home.headers.get("x-content-type-options")==="nosniff");
 check("测试环境禁止索引",(await (await get("/robots.txt")).text()).includes("Disallow: /"));
 console.log(JSON.stringify({passed:results.length,pages:urls.length},null,2));
 await mkdir("test-results",{recursive:true});await writeFile("test-results/pages.json",JSON.stringify(pageResults,null,2));
}finally{
 if(inquiryId)await db.inquiry.delete({where:{id:inquiryId}});
 if(draftId)await db.content.delete({where:{id:draftId}});
 await db.auditLog.deleteMany({where:{actorId:{in:users}}});
 await db.user.deleteMany({where:{id:{in:users}}});
 await mkdir("test-results",{recursive:true});await writeFile("test-results/smoke.json",JSON.stringify(results,null,2));
 await db.$disconnect();
}
