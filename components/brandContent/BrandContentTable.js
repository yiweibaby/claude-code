"use client";

import { formatDate } from "@/lib/date";
import { formatNumber } from "@/lib/creatorAggregate";
import StatusButtons from "@/components/brandContent/StatusButtons";

export default function BrandContentTable({ items, onStatusChange, onEdit, onDelete }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-card">
      <table className="w-full min-w-[1100px] text-left text-sm">
        <thead>
          <tr className="border-b border-border text-xs text-muted">
            <th className="px-4 py-3 font-medium">標題</th>
            <th className="px-4 py-3 font-medium">類型</th>
            <th className="px-4 py-3 font-medium">品牌／系列</th>
            <th className="px-4 py-3 font-medium">素材連結</th>
            <th className="px-4 py-3 font-medium">平台</th>
            <th className="px-4 py-3 font-medium">排定日期</th>
            <th className="px-4 py-3 font-medium">觸及／互動／轉換</th>
            <th className="px-4 py-3 font-medium">審核狀態</th>
            <th className="px-4 py-3 font-medium">操作</th>
          </tr>
        </thead>
        <tbody>
          {items.length === 0 ? (
            <tr>
              <td colSpan={9} className="px-4 py-10 text-center text-muted">
                尚無資料
              </td>
            </tr>
          ) : (
            items.map((item) => (
              <tr
                key={item.id}
                className="border-b border-border last:border-0 hover:bg-background"
              >
                <td className="max-w-[220px] px-4 py-3 font-medium text-foreground">
                  <span className="line-clamp-2">{item.title}</span>
                </td>
                <td className="px-4 py-3 text-muted">{item.type}</td>
                <td className="px-4 py-3 text-muted">{item.brand || "—"}</td>
                <td className="max-w-[160px] px-4 py-3">
                  {item.asset_link ? (
                    <a
                      href={item.asset_link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block truncate text-accent hover:underline"
                    >
                      {item.asset_link}
                    </a>
                  ) : (
                    <span className="text-muted">—</span>
                  )}
                </td>
                <td className="px-4 py-3 text-muted">{item.platform || "—"}</td>
                <td className="px-4 py-3 text-muted">{formatDate(item.scheduled_date)}</td>
                <td className="px-4 py-3 text-muted">
                  {formatNumber(item.reach)}／{formatNumber(item.engagement)}／
                  {formatNumber(item.conversions)}
                </td>
                <td className="px-4 py-3">
                  <StatusButtons
                    value={item.status}
                    onChange={(status) => onStatusChange(item.id, status)}
                  />
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => onEdit(item)}
                      className="rounded-lg border border-accent px-2.5 py-1 text-xs font-medium text-accent hover:bg-accent/10"
                    >
                      編輯
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(item.id)}
                      className="rounded-lg border border-border px-2.5 py-1 text-xs text-rose-600 hover:bg-rose-50"
                    >
                      刪除
                    </button>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
