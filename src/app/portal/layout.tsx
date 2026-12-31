import { requireUser } from "@/lib/auth";
import { DashboardShell } from "@/components/dashboard-shell";
export const metadata={title:"客户门户",robots:{index:false,follow:false}};
export default async function PortalLayout({children}:{children:React.ReactNode}){const user=await requireUser();return <DashboardShell user={user}>{children}</DashboardShell>;}
