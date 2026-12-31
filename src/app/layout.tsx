import type { Metadata, Viewport } from "next";
import { siteUrl } from "@/lib/content";
import "./globals.css";
import "./brand-theme.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: "力特海｜工业增压设备与压力测试系统", template: "%s｜力特海增压科技" },
  description: "苏州力特海提供空气增压泵、气体增压设备、压力测试台、爆破与脉冲试验系统及高压配件，支持工况选型与非标试验台需求咨询。",
  robots: process.env.SITE_INDEXABLE === "true" ? { index: true, follow: true } : { index: false, follow: false },
  openGraph: { type: "website", locale: "zh_CN", siteName: "力特海增压科技", title: "力特海｜工业增压设备与压力测试系统", images: [{ url: "/images/og-cover.svg", width: 1200, height: 630 }] }
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#06111b" };
export const dynamic = "force-dynamic";
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="zh-CN" data-scroll-behavior="smooth"><body><a href="#main-content" className="skip-link">跳转到主要内容</a>{children}</body></html>;
}
