"use client";

import { useState } from "react";
import { formatDate } from "@/lib/date";
import { copyText, buildAssetCopyText } from "@/lib/clipboard";

export default function AssetCard({ asset, onDragStart, onManage }) {
  const [copied, setCopied] = useState(false);
  const creator = asset.creators || {};

  async function handleCopy() {
    const ok = await copyText(buildAssetCopyText(asset));
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }
  }

  return (
    <div
      draggable
      onDragStart={(e) => onDragStart(e, asset.id)}
      className="cursor-grab rounded-lg border border-border bg-card p-3 shadow-sm active:cursor-grabbing"
    >
      <p className="truncate text-sm font-semibold text-foreground">
        {asset.asset_name || asset.link || asset.ad_code || "（未命名素材）"}
      </p>
      <p className="mt-0.5 text-xs text-muted">{creator.name || "—"}</p>

      <div className="mt-2 flex flex-wrap gap-1.5">
        <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[11px] text-gray-700">
          {asset.asset_type}
        </span>
        {asset.planned_platform ? (
          <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[11px] text-gray-700">
            {asset.planned_platform}
          </span>
        ) : null}
      </div>

      <p className="mt-2 text-[11px] text-muted">
        {formatDate(asset.start_date)} ～{" "}
        {asset.is_permanent ? "永久投放" : formatDate(asset.end_date)}
      </p>

      <div className="mt-2 flex gap-2">
        <button
          type="button"
          onClick={handleCopy}
          className="rounded-lg border border-border px-2 py-1 text-[11px] text-foreground hover:bg-background"
        >
          {copied ? "已複製" : "複製資訊"}
        </button>
        <button
          type="button"
          onClick={() => onManage(asset)}
          className="rounded-lg border border-accent px-2 py-1 text-[11px] font-medium text-accent hover:bg-accent/10"
        >
          管理
        </button>
      </div>
    </div>
  );
}
