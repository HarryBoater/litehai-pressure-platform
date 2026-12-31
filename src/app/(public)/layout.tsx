import { getSettings } from "@/lib/content";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings();
  return <div className="public-site"><SiteHeader shortName={settings.shortName} tagline={settings.tagline}/><main id="main-content">{children}</main><SiteFooter settings={settings}/></div>;
}
