"use client";

import Link from "next/link";
import { formatDate } from "@/lib/date";
import { formatNumber } from "@/lib/creatorAggregate";

export default function PartnerCard({ partner, onDragStart }) {
  return (
    <div
      draggable
      onDragStart={(e) => onDragStart(e, partner.id)}
      className="cursor-grab rounded-lg border border-border bg-card p-3 shadow-sm active:cursor-grabbing"
    >
      <Link
        href={`/biz-partners/${partner.id}`}
        className="text-sm font-semibold text-foreground hover:text-accent"
      >
        {partner.name}
      </Link>
      <p className="mt-0.5 text-xs text-muted">
        {partner.industry || "—"}
        {partner.collab_type ? `・${partner.collab_type}` : ""}
      </p>
      {partner.contact_name ? (
        <p className="mt-1 text-xs text-muted">
          窗口：{partner.contact_name}
          {partner.contact_title ? `（${partner.contact_title}）` : ""}
        </p>
      ) : null}
      {partner.budget_value != null ? (
        <p className="mt-1 text-xs text-foreground">
          預算／資源價值：{formatNumber(partner.budget_value)}
        </p>
      ) : null}
      <p className="mt-2 text-[11px] text-muted">
        最後異動：{formatDate(partner.status_changed_at)}
      </p>
    </div>
  );
}
