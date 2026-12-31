import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { hash } from "bcryptjs";
import { randomBytes } from "node:crypto";
import { readFile, writeFile, mkdir, copyFile } from "node:fs/promises";
import { defaultSettings } from "../src/lib/constants";

const db = new PrismaClient();
type Legacy = { sourceUrl:string;title:string;model:string;categorySlug:string;image:string;summary:string;body:string;publishedAt:string };
async function main(){
  await db.setting.upsert({where:{key:"site"},update:{},create:{key:"site",value:JSON.stringify(defaultSettings)}});
  let legacy:{products:Legacy[];articles:Legacy[];categories:{slug:string;name:string}[]}|null=null;
  try{legacy=JSON.parse(await readFile("data/legacy-content.json","utf8"));}catch{console.warn("No legacy snapshot found. Run npm run import:legacy before seeding to import the original catalog.");}
  const categories = legacy?.categories||[{slug:"kqzyb",name:"空气增压泵"},{slug:"qtzyj",name:"气体增压机"},{slug:"qlcst",name:"压力测试台"},{slug:"gyfj",name:"高压阀件"}];
  const catMap = new Map<string,string>();
  for(const [sort,c] of categories.entries()){const cat=await db.category.upsert({where:{slug:c.slug},update:{},create:{slug:c.slug,name:c.name,sort}});catMap.set(c.slug,cat.id);}
  const curated:Record<string,{title:string;summary:string;sort:number;specs?:{label:string;value:string}[]}>= {
    "871":{title:"压力测试台",summary:"面向软管、管材与容器的保压、爆破及脉冲试验。支持手动或自动控制，按测试介质与压力需求沟通配置。",sort:0,specs:[{label:"产品型号",value:"PU-80"},{label:"输出压力（旧站选型记录）",value:"80 bar"},{label:"控制方式",value:"手动 / 自动"},{label:"试验方式",value:"保压 / 爆破 / 脉冲"}]},
    "868":{title:"水锤爆破测试机",summary:"用于软管与容器的压力强度测试，支持试验过程记录及测试数据保存。具体试验范围与配置按工况确认。",sort:4},
    "348":{title:"空气增压泵",summary:"用于工厂压缩空气二级增压，适合局部气源压力不足时的设备配套选型。请提供入口压力、目标压力与用气量。",sort:1},
    "2897":{title:"气体增压泵",summary:"SY-850 气体增压泵，用于空气与氮气增压及散热器、冷却管、阀门等产品检测工况。",sort:5}
  };
  for(const [index,p] of (legacy?.products||[]).entries()){
    const oldId=p.sourceUrl.match(/\/(\d+)\.html/)?.[1]||String(index);
    const override=curated[oldId];
    const title=oldId==="2838"?"冷凝器疲劳测试台":override?.title||p.title.replace(/泰州|广州|制造生产|厂家直销|送货上门|新款/g,"").replace(/\s+/g," ").trim();
    const image=p.image||"";
    const featured=override?.sort===0||override?.sort===1||(!override&&p.title==="超高压软管"&&p.model==="N5/6");
    const sort=override?.sort??(featured?2:index+10);
    const sourceCategory=p.sourceUrl.match(/index\.php\/([^/]+)\//)?.[1];
    const categorySlug=oldId==="1013"?"kqzyb":["2897","324"].includes(oldId)?"qtzyj":["207","208","173","174","175","176"].includes(oldId)?"gysdb":p.categorySlug||sourceCategory||"";
    const categoryId=catMap.get(categorySlug);
    const body=oldId==="871"?"PU-80 压力测试台，用于软管与容器的保压、爆破及脉冲试验选型沟通。\n\n旧站型号记录列示输出压力 80 bar、流量 9–45 L/min、手动或自动控制。上述数值为历史资料，实际配置、试验介质、流量与接口需在采购前书面确认。\n\n请提供试件材质与尺寸、目标压力、试验介质、试验时间、测试通道及数据记录要求。技术人员将结合具体型号核对设备配置和验收方法。\n\n资料核对说明\n旧站同页还混有 10–700 MPa 等其他范围的通用描述，与 PU-80 的 80 bar 型号记录不一致。本页未将该通用范围作为 PU-80 参数。旧站列出的标准版本也需要按项目核对，本站不据此声明现行认证或符合性。":p.body;
    const inconsistent=oldId==="1013";
    await db.content.upsert({where:{sourceUrl:p.sourceUrl},update:{},create:{kind:"PRODUCT",slug:`${(p.model||"equipment").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")||"equipment"}-${oldId}`,title,model:p.model,summary:override?.summary||p.summary,body,image,categoryId,specs:JSON.stringify(override?.specs||[]),sourceUrl:p.sourceUrl,published:!inconsistent,featured,sort,publishedAt:p.publishedAt?new Date(`${p.publishedAt}T00:00:00+08:00`):new Date("2023-01-01")}});
  }
  for(const [i,a] of (legacy?.articles||[]).entries()) await db.content.upsert({where:{sourceUrl:a.sourceUrl},update:{},create:{kind:"ARTICLE",slug:`technical-${a.sourceUrl.match(/\/(\d+)\.html/)?.[1]||i}`,title:a.title,summary:a.summary,body:a.body,sourceUrl:a.sourceUrl,published:true,publishedAt:a.publishedAt?new Date(`${a.publishedAt}T00:00:00+08:00`):new Date("2023-01-01"),subtitle:"原站技术资料"}});
  const solutions=[
    {slug:"automotive-testing",title:"汽车零部件与管路",subtitle:"软管、制动管路与冷却部件测试",summary:"面向软管制造、汽车零部件生产与检测环节，沟通保压、爆破及脉冲试验需求。",body:"汽车及摩托车制动软管、金属与非金属软管等产品，需要结合具体产品标准和检测目的选择试验设备。力特海原站提供压力测试台、水锤测试台与脉冲试验设备。\n\n选型沟通建议提供试件材质与尺寸、目标压力、试验介质、试验次数、频率、温度要求，以及拟采用的标准版本。技术人员可据此核对控制方式、接口与工装需求。\n\n涉及安全和认证的测试，需在采购前书面确认设备配置、适用标准及验收方法。",image:"",sort:0},
    {slug:"industrial-air",title:"工厂气源与设备配套",subtitle:"局部气源增压与设备用气支持",summary:"围绕产线局部压力不足、设备配套和气体增压需求，选择增压泵与系统。",body:"当现有压缩空气系统的局部压力不能满足设备需求时，可先评估用气端的目标压力、峰值流量与持续运行时间。力特海提供空气增压泵及增压系统的工况选型咨询。\n\n请说明现有空压系统的压力、用气端需求、同时使用的设备数量，以及可用的驱动气源。涉及气体介质时，还需明确介质成分、纯度与材料相容性要求。\n\n增压设备的输出能力与入口条件、增压比及流量相关。请结合完整工况确认型号和配套。",image:"",sort:1},
    {slug:"laboratory",title:"检测实验室与研发",subtitle:"耐压、爆破、气密性与脉冲试验",summary:"根据试件、介质、控制和数据记录要求，梳理常规与非标试验台方案。",body:"实验室和研发环节通常需要围绕试件特性、测试方法与数据记录要求确定试验平台。力特海提供耐压、爆破、气密性、脉冲及电脑控制试验台的需求沟通。\n\n请提供测试对象、压力和温度范围、测试通道数量、控制精度、数据采样与报告需求。测试标准应明确编号与现行版本。\n\n非标试验台需进一步确认安全防护、泄压、工装及交付验收条件。",image:"",sort:2},
    {slug:"energy-process",title:"能源化工与工程配套",subtitle:"高压管路、阀件与压力检测",summary:"为石油化工、造船、电力及工程配套场景，沟通增压与高压连接需求。",body:"力特海原站介绍的应用行业包括造船、石油化工、电力、航空与铁路。具体设备与高压配件需要结合介质、压力、材料及现场要求选型。\n\n请在咨询中提供工作介质、压力范围、温度、接口标准、使用环境及适用法规。高压软管、管材、阀件与仪表应按系统条件进行配套核对。\n\n涉及易燃、腐蚀或其他危险介质时，应由具备相应能力的人员完成工况评估、安装和操作。",image:"",sort:3}
  ];
  for(const s of solutions) await db.content.upsert({where:{slug:s.slug},update:{},create:{...s,kind:"SOLUTION",published:true}});
  const articles=[
    {slug:"pressure-selection-checklist",title:"选增压泵之前，先确认这 5 项工况",summary:"入口压力、目标压力、介质、流量与运行方式，是选型沟通的起点。整理好这些条件，技术沟通会更具体。",body:"增压泵选型需要从实际使用条件开始。只给出目标压力，通常还不足以确认适用型号。\n\n1. 工作介质\n说明介质是空气、氮气、水、油或其他介质，并提供温度、纯度与材料相容性要求。\n\n2. 入口压力\n提供可用入口压力及其波动范围，同时说明驱动气源条件。\n\n3. 目标压力\n明确正常工作压力、最高压力与保压要求，并标明单位。\n\n4. 流量与用量\n说明所需流量、试件容积、加压时间及同时使用的通道数量。\n\n5. 运行与控制方式\n说明设备是间歇使用还是持续运行，是否需要自动控制、数据记录与测试报告。\n\n可通过咨询表单提交上述信息。技术人员会进一步核对具体型号、接口、配套与安全条件。"},
    {slug:"pressure-tests-explained",title:"耐压、爆破与脉冲试验，分别确认什么",summary:"根据试件和检测目的选择试验方式，并在采购前确认标准、控制要求和验收条件。",body:"不同压力试验关注的检测目的与工况不同。选择测试台时，应先确定适用的产品标准和试验方法。\n\n耐压试验\n在规定压力和时间条件下，检查试件能否满足相应要求。具体压力、保压时间和判定条件应以适用标准为准。\n\n爆破试验\n通过持续升压等规定方法评估试件的破坏压力。试件防护、泄压和操作区域的安全要求需要提前确认。\n\n脉冲试验\n按规定压力变化、频率和循环条件进行试验。应一并确认介质温度、波形、试验次数及数据记录要求。\n\n设备采购前，建议书面列出标准编号与版本、试件信息、压力与温度范围、控制方式、采样记录及验收方法。"}
  ];
  for(const [i,a] of articles.entries()) await db.content.upsert({where:{slug:a.slug},update:{},create:{...a,kind:"ARTICLE",subtitle:"选型指南",published:true,featured:true,sort:i}});
  try{const p=legacy?.products.find(p=>p.sourceUrl.endsWith("/871.html"));if(p?.image)await copyFile(`public${p.image}`,"public/images/pressure-system.webp");}catch{}
  if(!(await db.user.findFirst({where:{role:"ADMIN"}}))){
    if(process.env.NODE_ENV==="production"&&(!process.env.ADMIN_EMAIL||!process.env.ADMIN_PASSWORD))throw new Error("Production requires ADMIN_EMAIL and ADMIN_PASSWORD");
    const email=process.env.ADMIN_EMAIL||"admin@litehai.local";
    const password=process.env.ADMIN_PASSWORD||randomBytes(18).toString("base64url");
    if(password.length<12||Buffer.byteLength(password)>72)throw new Error("Administrator password must be 12–72 UTF-8 bytes");
    await db.user.create({data:{email,passwordHash:await hash(password,12),name:"网站管理员",company:defaultSettings.companyName,role:"ADMIN"}});
    if(!process.env.ADMIN_PASSWORD){await mkdir(".local",{recursive:true});await writeFile(".local/admin-credentials.txt",`Local development administrator\nEmail: ${email}\nPassword: ${password}\nChange this password before deployment.\n`,{mode:0o600});console.log("Local administrator credentials saved to .local/admin-credentials.txt");}
  }
  console.log(JSON.stringify({products:await db.content.count({where:{kind:"PRODUCT"}}),articles:await db.content.count({where:{kind:"ARTICLE"}}),solutions:await db.content.count({where:{kind:"SOLUTION"}}),categories:await db.category.count()}));
}
main().finally(()=>db.$disconnect());
