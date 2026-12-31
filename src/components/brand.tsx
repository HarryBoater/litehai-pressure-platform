import Link from "next/link";

export function Brand({ inverse = false, shortName = "力特海", tagline = "增压设备与压力测试系统" }: { inverse?: boolean; shortName?: string; tagline?: string }) {
  return <Link href="/" className={`brand ${inverse ? "brand-inverse" : ""}`} aria-label="力特海首页">
    <svg width="42" height="42" viewBox="0 0 42 42" fill="none" aria-hidden="true"><path d="M3 7h10v23h26v9H3V7Z" fill="currentColor"/><path d="M18 3h21v9H28v13H18V3Z" fill="#62e4c0"/><path d="M31 16h8v9h-8z" fill="#62e4c0"/></svg>
    <span><strong>{shortName} <i>Litehai</i></strong><small>{tagline}</small></span>
  </Link>;
}
