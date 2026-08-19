"use client";

import { useState } from "react";
import Link from "next/link";
import { formatDate } from "@/lib/date";
import { sumInsights, formatNumber } from "@/lib/creatorAggregate";

function LicenseBadge({ label, status }) {
  const ok = status === "可授權";
  return (
    <span
      className={`rounded-full px-2 py-0.5 text-xs ${
        ok ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-600"
      }`}
    >
      {label}：{status}
    </span>
  );
}

export default function CreatorCard({ creator, onDragStart }) {
  const [expanded, setExpanded] = useState(false);
  const assets = creator.creator_assets || [];
  const hasAssets = assets.length > 0;
  const { totals, count } = sumInsights(assets);

  return (
    <div
      draggable
      onDragStart={(e) => onDragStart(e, creator.id)}
      className="cursor-grab rounded-lg border border-border bg-card p-3 shadow-sm active:cursor-grabbing"
    >
      <div className="flex items-start justify-between gap-2">
        <Link
          href={`/creators/${creator.id}`}
          className="min-w-0 text-sm font-semibold text-foreground hover:text-accent"
        >
          {creator.name}
        </Link>
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="shrink-0 text-xs text-muted hover:text-foreground"
          aria-label="展開/收合"
        >
          {expanded ? "▲" : "▼"}
        </button>
      </div>
      <p className="mt-0.5 text-xs text-muted">
        {creator.platform || "—"}
        {creator.followers != null ? `・${formatNumber(creator.followers)} 粉絲` : ""}
      </p>

      {creator.tags?.length ? (
        <div className="mt-2 flex flex-wrap gap-1">
          {creator.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full bg-accent/10 px-2 py-0.5 text-[11px] text-accent"
            >
              {tag}
            </span>
          ))}
        </div>
      ) : null}

      <div className="mt-2 flex flex-wrap gap-1.5">
        <LicenseBadge label="廣告" status={creator.ad_license_status} />
        <LicenseBadge label="素材" status={creator.asset_license_status} />
        {hasAssets ? (
          <span className="rounded-full bg-amber-50 px-2 py-0.5 text-xs text-amber-700">
            已有廣告素材
          </span>
        ) : null}
      </div>

      <p className="mt-2 text-[11px] text-muted">
        最後異動：{formatDate(creator.status_changed_at)}
      </p>

      {expanded ? (
        <div className="mt-3 space-y-2 border-t border-border pt-2">
          <div>
            <p className="mb-1 text-[11px] font-medium text-muted">素材簡要清單</p>
            {assets.length === 0 ? (
              <p className="text-xs text-muted">尚無素材</p>
            ) : (
              <ul className="space-y-1">
                {assets.map((asset) => (
                  <li
                    key={asset.id}
                    className="flex items-center justify-between text-xs text-foreground"
                  >
                    <span className="truncate">
                      {asset.asset_name || asset.asset_type}
                    </span>
                    <span className="shrink-0 text-muted">{asset.status}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div>
            <p className="mb-1 text-[11px] font-medium text-muted">洞察報告加總</p>
            {count === 0 ? (
              <p className="text-xs text-muted">尚無洞察報告</p>
            ) : (
              <p className="text-xs text-foreground">
                觸及 {formatNumber(totals.reach)}・觀看 {formatNumber(totals.views)}
                ・讚 {formatNumber(totals.likes)}・留言 {formatNumber(totals.comments)}
                ・分享 {formatNumber(totals.shares)}・收藏 {formatNumber(totals.saves)}
              </p>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
