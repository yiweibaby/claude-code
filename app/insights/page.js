"use client";

import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { todayDateString } from "@/lib/date";
import { toCsv, downloadCsv } from "@/lib/csv";
import { formatNumber } from "@/lib/creatorAggregate";
import CreatorInsightsModal from "@/components/insights/CreatorInsightsModal";

const SELECT_QUERY = `id, name, platform, followers, short_link, short_link_clicks, creator_assets ( id, asset_insights ( id ) )`;

const CSV_COLUMNS = [
  { label: "姓名", value: (c) => c.name },
  { label: "平台", value: (c) => c.platform },
  { label: "粉絲數", value: (c) => c.followers },
  { label: "素材數量", value: (c) => c.assetCount },
  { label: "已填寫報告的素材數", value: (c) => c.filledCount },
  { label: "未填寫數", value: (c) => c.unfilledCount },
  { label: "短連結", value: (c) => c.short_link },
  { label: "短連結點擊數", value: (c) => c.short_link_clicks },
];

export default function InsightsPage() {
  const [creators, setCreators] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [viewingCreatorId, setViewingCreatorId] = useState(null);

  async function loadCreators() {
    const { data, error: fetchError } = await supabase.from("creators").select(SELECT_QUERY);
    if (fetchError) {
      setError(fetchError.message);
    } else {
      setError("");
      setCreators(data || []);
    }
    setLoading(false);
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadCreators();
  }, []);

  const rows = useMemo(() => {
    return creators.map((c) => {
      const assets = c.creator_assets || [];
      const filledCount = assets.filter((a) => (a.asset_insights || []).length > 0).length;
      return {
        ...c,
        assetCount: assets.length,
        filledCount,
        unfilledCount: assets.length - filledCount,
      };
    });
  }, [creators]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((c) => c.name?.toLowerCase().includes(q));
  }, [rows, search]);

  function handleExportCsv() {
    const csv = toCsv(CSV_COLUMNS, filtered);
    downloadCsv(`insights_${todayDateString()}.csv`, csv);
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">洞察報告</h1>
        <p className="mt-1 text-sm text-muted">
          追蹤每位創作者的廣告素材數量與洞察報告填寫狀況。
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="依姓名搜尋…"
          className="w-64 rounded-lg border border-border bg-card px-3 py-1.5 text-sm outline-none focus:border-accent"
        />
        <button
          type="button"
          onClick={handleExportCsv}
          className="rounded-lg border border-border bg-card px-4 py-1.5 text-sm font-medium text-foreground hover:bg-background"
        >
          匯出 CSV
        </button>
      </div>

      {error ? (
        <p className="rounded-md bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>
      ) : null}

      {loading ? (
        <p className="text-sm text-muted">載入中…</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border bg-card">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead>
              <tr className="border-b border-border text-xs text-muted">
                <th className="px-4 py-3 font-medium">姓名</th>
                <th className="px-4 py-3 font-medium">平台</th>
                <th className="px-4 py-3 font-medium">粉絲數</th>
                <th className="px-4 py-3 font-medium">素材數量</th>
                <th className="px-4 py-3 font-medium">已填寫報告的素材數</th>
                <th className="px-4 py-3 font-medium">未填寫數</th>
                <th className="px-4 py-3 font-medium">短連結點擊數</th>
                <th className="px-4 py-3 font-medium">操作</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-10 text-center text-muted">
                    尚無資料
                  </td>
                </tr>
              ) : (
                filtered.map((c) => (
                  <tr
                    key={c.id}
                    className="border-b border-border last:border-0 hover:bg-background"
                  >
                    <td className="px-4 py-3 font-medium text-foreground">{c.name}</td>
                    <td className="px-4 py-3 text-muted">{c.platform || "—"}</td>
                    <td className="px-4 py-3 text-muted">{formatNumber(c.followers)}</td>
                    <td className="px-4 py-3 text-muted">{c.assetCount}</td>
                    <td className="px-4 py-3 text-muted">{c.filledCount}</td>
                    <td className="px-4 py-3 text-muted">{c.unfilledCount}</td>
                    <td className="px-4 py-3 text-muted">
                      {formatNumber(c.short_link_clicks)}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => setViewingCreatorId(c.id)}
                        className="rounded-lg border border-accent px-3 py-1 text-xs font-medium text-accent hover:bg-accent/10"
                      >
                        查看
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {viewingCreatorId ? (
        <CreatorInsightsModal
          key={viewingCreatorId}
          creatorId={viewingCreatorId}
          onClose={() => {
            setViewingCreatorId(null);
            loadCreators();
          }}
        />
      ) : null}
    </div>
  );
}
