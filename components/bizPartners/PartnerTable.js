"use client";

import { useRouter } from "next/navigation";
import { formatDate } from "@/lib/date";
import { formatNumber } from "@/lib/creatorAggregate";
import { PARTNER_STAGE_STYLES } from "@/lib/bizPartnerConstants";

export default function PartnerTable({ partners }) {
  const router = useRouter();

  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-card">
      <table className="w-full min-w-[900px] text-left text-sm">
        <thead>
          <tr className="border-b border-border text-xs text-muted">
            <th className="px-4 py-3 font-medium">公司／品牌名稱</th>
            <th className="px-4 py-3 font-medium">產業類別</th>
            <th className="px-4 py-3 font-medium">合作類型</th>
            <th className="px-4 py-3 font-medium">窗口</th>
            <th className="px-4 py-3 font-medium">合作階段</th>
            <th className="px-4 py-3 font-medium">預算／資源價值</th>
            <th className="px-4 py-3 font-medium">最後異動</th>
          </tr>
        </thead>
        <tbody>
          {partners.length === 0 ? (
            <tr>
              <td colSpan={7} className="px-4 py-10 text-center text-muted">
                尚無資料
              </td>
            </tr>
          ) : (
            partners.map((partner) => (
              <tr
                key={partner.id}
                onClick={() => router.push(`/biz-partners/${partner.id}`)}
                className="cursor-pointer border-b border-border last:border-0 hover:bg-background"
              >
                <td className="px-4 py-3 font-medium text-foreground">{partner.name}</td>
                <td className="px-4 py-3 text-muted">{partner.industry || "—"}</td>
                <td className="px-4 py-3 text-muted">{partner.collab_type || "—"}</td>
                <td className="px-4 py-3 text-muted">
                  {partner.contact_name || "—"}
                  {partner.contact_title ? `（${partner.contact_title}）` : ""}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs ${
                      PARTNER_STAGE_STYLES[partner.stage] || "bg-gray-100 text-gray-700"
                    }`}
                  >
                    {partner.stage}
                  </span>
                </td>
                <td className="px-4 py-3 text-muted">
                  {partner.budget_value != null ? formatNumber(partner.budget_value) : "—"}
                </td>
                <td className="px-4 py-3 text-muted">
                  {formatDate(partner.status_changed_at)}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
