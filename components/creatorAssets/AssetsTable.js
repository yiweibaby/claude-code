"use client";

import { useState } from "react";
import { formatDate } from "@/lib/date";
import { copyText, buildAssetCopyText } from "@/lib/clipboard";

function LicenseTag({ status }) {
  const ok = status === "可授權";
  return (
    <span
      className={`rounded-full px-2 py-0.5 text-xs ${
        ok ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-600"
      }`}
    >
      {status || "—"}
    </span>
  );
}

function CopyButton({ asset }) {
  const [copied, setCopied] = useState(false);
  async function handleCopy() {
    const ok = await copyText(buildAssetCopyText(asset));
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }
  }
  return (
    <button
      type="button"
      onClick={handleCopy}
      className="rounded-lg border border-border px-2.5 py-1 text-xs text-foreground hover:bg-background"
    >
      {copied ? "已複製" : "複製資訊"}
    </button>
  );
}

export default function AssetsTable({ assets, onManage }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-card">
      <table className="w-full min-w-[1100px] text-left text-sm">
        <thead>
          <tr className="border-b border-border text-xs text-muted">
            <th className="px-4 py-3 font-medium">創作者</th>
            <th className="px-4 py-3 font-medium">廣告授權</th>
            <th className="px-4 py-3 font-medium">素材授權</th>
            <th className="px-4 py-3 font-medium">內容連結</th>
            <th className="px-4 py-3 font-medium">素材名稱</th>
            <th className="px-4 py-3 font-medium">廣告代碼</th>
            <th className="px-4 py-3 font-medium">類型</th>
            <th className="px-4 py-3 font-medium">狀態</th>
            <th className="px-4 py-3 font-medium">預計平台</th>
            <th className="px-4 py-3 font-medium">投放日期</th>
            <th className="px-4 py-3 font-medium">操作</th>
          </tr>
        </thead>
        <tbody>
          {assets.length === 0 ? (
            <tr>
              <td colSpan={11} className="px-4 py-10 text-center text-muted">
                尚無資料
              </td>
            </tr>
          ) : (
            assets.map((asset) => {
              const creator = asset.creators || {};
              return (
                <tr
                  key={asset.id}
                  className="border-b border-border last:border-0 hover:bg-background"
                >
                  <td className="px-4 py-3 font-medium text-foreground">
                    {creator.name || "—"}
                  </td>
                  <td className="px-4 py-3">
                    <LicenseTag status={creator.ad_license_status} />
                  </td>
                  <td className="px-4 py-3">
                    <LicenseTag status={creator.asset_license_status} />
                  </td>
                  <td className="max-w-[200px] px-4 py-3">
                    {asset.link ? (
                      <a
                        href={asset.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block truncate text-accent hover:underline"
                      >
                        {asset.link}
                      </a>
                    ) : (
                      <span className="text-muted">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-muted">{asset.asset_name || "—"}</td>
                  <td className="px-4 py-3 text-muted">{asset.ad_code || "—"}</td>
                  <td className="px-4 py-3 text-muted">{asset.asset_type}</td>
                  <td className="px-4 py-3 text-muted">{asset.status}</td>
                  <td className="px-4 py-3 text-muted">{asset.planned_platform || "—"}</td>
                  <td className="px-4 py-3 text-muted">
                    {formatDate(asset.start_date)} ～{" "}
                    {asset.is_permanent ? "永久" : formatDate(asset.end_date)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <CopyButton asset={asset} />
                      <button
                        type="button"
                        onClick={() => onManage(asset)}
                        className="rounded-lg border border-accent px-2.5 py-1 text-xs font-medium text-accent hover:bg-accent/10"
                      >
                        管理
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}
