import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { CategoryEditor } from "@/components/admin-forms";
export default async function CategoriesPage(){await requireAdmin();const list=await db.category.findMany({orderBy:{sort:"asc"}});return <><div className="dashboard-heading"><div><h1>产品分类</h1><p>管理产品分类名称、说明与展示顺序。</p></div></div><div className="settings-grid"><CategoryEditor/>{list.map(c=><CategoryEditor key={c.id} category={c}/>)}</div></>;}
