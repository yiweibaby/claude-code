"use client";

import { useRouter } from "next/navigation";
import { formatDate } from "@/lib/date";
import { formatNumber } from "@/lib/creatorAggregate";
import { STAGE_STYLES } from "@/lib/creatorConstants";

function assetStatusSummary(assets) {
  if (!assets || assets.length === 0) return "無素材";
  const counts = {};
  assets.forEach((a) => {
    counts[a.status] = (counts[a.status] || 0) + 1;
  });
  return Object.entries(counts)
    .map(([status, n]) => `${status}×${n}`)
    .join("、");
}

export default function CreatorTable({ creators }) {
  const router = useRouter();

  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-card">
      <table className="w-full min-w-[900px] text-left text-sm">
        <thead>
          <tr className="border-b border-border text-xs text-muted">
            <th className="px-4 py-3 font-medium">姓名</th>
            <th className="px-4 py-3 font-medium">平台</th>
            <th className="px-4 py-3 font-medium">粉絲數</th>
            <th className="px-4 py-3 font-medium">合作階段</th>
            <th className="px-4 py-3 font-medium">最後異動</th>
            <th className="px-4 py-3 font-medium">報價</th>
            <th className="px-4 py-3 font-medium">廣告授權</th>
            <th className="px-4 py-3 font-medium">素材授權</th>
            <th className="px-4 py-3 font-medium">廣告素材狀態</th>
          </tr>
        </thead>
        <tbody>
          {creators.length === 0 ? (
            <tr>
              <td colSpan={9} className="px-4 py-10 text-center text-muted">
                尚無資料
              </td>
            </tr>
          ) : (
            creators.map((creator) => (
              <tr
                key={creator.id}
                onClick={() => router.push(`/creators/${creator.id}`)}
                className="cursor-pointer border-b border-border last:border-0 hover:bg-background"
              >
                <td className="px-4 py-3 font-medium text-foreground">{creator.name}</td>
                <td className="px-4 py-3 text-muted">{creator.platform || "—"}</td>
                <td className="px-4 py-3 text-muted">
                  {formatNumber(creator.followers)}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs ${
                      STAGE_STYLES[creator.stage] || "bg-gray-100 text-gray-700"
                    }`}
                  >
                    {creator.stage}
                  </span>
                </td>
                <td className="px-4 py-3 text-muted">
                  {formatDate(creator.status_changed_at)}
                </td>
                <td className="px-4 py-3 text-muted">
                  {creator.deal_price != null ? formatNumber(creator.deal_price) : "—"}
                </td>
                <td className="px-4 py-3 text-muted">{creator.ad_license_status}</td>
                <td className="px-4 py-3 text-muted">{creator.asset_license_status}</td>
                <td className="px-4 py-3 text-muted">
                  {assetStatusSummary(creator.creator_assets)}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
