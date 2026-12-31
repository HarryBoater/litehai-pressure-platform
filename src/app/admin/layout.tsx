import { requireAdmin } from "@/lib/auth";
import { DashboardShell } from "@/components/dashboard-shell";
export const metadata={title:"管理后台",robots:{index:false,follow:false}};
export default async function AdminLayout({children}:{children:React.ReactNode}){const user=await requireAdmin();return <DashboardShell user={user} admin>{children}</DashboardShell>;}
