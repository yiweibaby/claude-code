"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  DashboardIcon,
  CreatorsIcon,
  AssetsIcon,
  InsightsIcon,
  BrandContentIcon,
  BizPartnersIcon,
  SopIcon,
} from "@/components/icons";

const navItems = [
  { href: "/", label: "儀表板", Icon: DashboardIcon },
  { href: "/creators", label: "創作者", Icon: CreatorsIcon },
  { href: "/creator-assets", label: "創作者廣告＆素材", Icon: AssetsIcon },
  { href: "/insights", label: "洞察報告", Icon: InsightsIcon },
  { href: "/brand-content", label: "品牌內容", Icon: BrandContentIcon },
  { href: "/biz-partners", label: "異業合作", Icon: BizPartnersIcon },
  { href: "/sop", label: "合作SOP", Icon: SopIcon },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex w-60 shrink-0 flex-col border-r border-border bg-card">
      <div className="flex h-16 items-center px-6">
        <span className="text-lg font-semibold tracking-tight text-foreground">
          Creator Admin
        </span>
      </div>
      <nav className="flex-1 space-y-1 px-3 py-2">
        {navItems.map(({ href, label, Icon }) => {
          const active =
            href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                active
                  ? "bg-accent/10 text-accent"
                  : "text-muted hover:bg-background hover:text-foreground"
              }`}
            >
              <Icon className="h-5 w-5 shrink-0" />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-border px-6 py-4 text-xs text-muted">
        內部管理工具
      </div>
    </aside>
  );
}
