import { getSettings } from "@/lib/content";
import { requireAdmin } from "@/lib/auth";
import { SettingsEditor } from "@/components/admin-forms";
export default async function SettingsPage(){await requireAdmin();const settings=await getSettings();return <><div className="dashboard-heading"><div><h1>站点设置</h1><p>维护首页、公司资料与全站联系方式。</p></div></div><SettingsEditor settings={settings}/></>;}
