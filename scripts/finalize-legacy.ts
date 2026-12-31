import { readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { load } from "./html";

const file="data/legacy-content.json";
const data=JSON.parse(await readFile(file,"utf8"));
const clean=(v:string)=>v.replace(/\u00a0/g," ").replace(/[ \t]+/g," ").replace(/\n\s*\n\s*\n/g,"\n\n").replace(/\s*上一(?:产品|信息|新闻)[\s\S]*$/,"").replace(/https?:\/\/www\.szlth\.cn\/?/g,"").trim();
async function parse(url:string){const key=createHash("sha256").update(url).digest("hex").slice(0,16);return load(await readFile(`data/legacy/${key}.html`,"utf8"));}
function bodyFrom($:ReturnType<typeof load>){const el=$("#detailed1, #detailed, .detailed").first();el.find("script,style,iframe,form,.info_previous_next_wrap").remove();el.find("br").replaceWith("\n");el.find("p,div,tr").append("\n");el.find("td,th").append("  ");return clean(el.text());}
for(const p of data.products){const $=await parse(p.sourceUrl);p.body=bodyFrom($).slice(0,25000)||p.body;p.summary=p.body.slice(0,170).replace(/\n/g," ");p.publishedAt=$(".category span").text().match(/20\d{2}-\d{2}-\d{2}/)?.[0]||"";}
const $=await parse("http://www.szlth.cn/index.php/news.html");const links=new Map<string,string>();$("a[href*='/companynews/'], a[href*='/industrytrends/']").each((_,el)=>{const a=$(el);if(a.attr("href")&&a.text().trim())links.set(new URL(a.attr("href")!,"http://www.szlth.cn").href,clean(a.text()));});
data.articles=[];
for(const [sourceUrl,title] of Array.from(links).slice(0,12)){try{const $=await parse(sourceUrl);const body=bodyFrom($);if(body.length>20)data.articles.push({sourceUrl,title,body:body.slice(0,25000),summary:body.slice(0,150).replace(/\n/g," "),model:"",categorySlug:"",image:"",publishedAt:$(".category span").text().match(/20\d{2}-\d{2}-\d{2}/)?.[0]||"",specs:[]});}catch{}}
await writeFile(file,JSON.stringify(data,null,2));
console.log(JSON.stringify({products:data.products.length,articles:data.articles.length,emptyProducts:data.products.filter((p:{body:string})=>!p.body).length}));
