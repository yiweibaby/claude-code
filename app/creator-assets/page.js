"use client";

import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { todayDateString } from "@/lib/date";
import { toCsv, downloadCsv } from "@/lib/csv";
import AssetKanban from "@/components/creatorAssets/AssetKanban";
import AssetsTable from "@/components/creatorAssets/AssetsTable";
import AssetsCalendarView from "@/components/creatorAssets/AssetsCalendarView";
import AssetManageModal from "@/components/creatorAssets/AssetManageModal";

const SELECT_QUERY = `*, creators ( id, name, ad_license_status, ad_license_duration, ad_license_note, asset_license_status, asset_license_duration, asset_license_note )`;

const VIEWS = [
  { key: "kanban", label: "看板檢視" },
  { key: "table", label: "表格檢視" },
  { key: "calendar", label: "行事曆" },
];

const CSV_COLUMNS = [
  { label: "創作者", value: (a) => a.creators?.name },
  { label: "廣告授權", value: (a) => a.creators?.ad_license_status },
  { label: "素材授權", value: (a) => a.creators?.asset_license_status },
  { label: "內容連結", value: (a) => a.link },
  { label: "素材名稱", value: (a) => a.asset_name },
  { label: "廣告代碼", value: (a) => a.ad_code },
  { label: "短連結", value: (a) => a.short_link },
  { label: "UTM", value: (a) => a.utm },
  { label: "類型", value: (a) => a.asset_type },
  { label: "狀態", value: (a) => a.status },
  { label: "預計平台", value: (a) => a.planned_platform },
  { label: "投放開始日期", value: (a) => a.start_date },
  { label: "投放結束日期", value: (a) => (a.is_permanent ? "永久投放" : a.end_date) },
  { label: "備註", value: (a) => a.review_note },
];

export default function CreatorAssetsPage() {
  const [view, setView] = useState("kanban");
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [managingAsset, setManagingAsset] = useState(null);

  async function loadAssets() {
    const { data, error: fetchError } = await supabase
      .from("creator_assets")
      .select(SELECT_QUERY)
      .order("created_at", { ascending: false });
    if (fetchError) {
      setError(fetchError.message);
    } else {
      setError("");
      setAssets(data || []);
    }
    setLoading(false);
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadAssets();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return assets;
    return assets.filter((a) => {
      const creatorName = a.creators?.name?.toLowerCase() || "";
      return (
        creatorName.includes(q) ||
        a.asset_name?.toLowerCase().includes(q) ||
        a.ad_code?.toLowerCase().includes(q)
      );
    });
  }, [assets, search]);

  async function handleStatusChange(assetId, newStatus) {
    const asset = assets.find((a) => a.id === assetId);
    if (!asset || asset.status === newStatus) return;

    setAssets((prev) =>
      prev.map((a) => (a.id === assetId ? { ...a, status: newStatus } : a))
    );

    const { error: updateError } = await supabase
      .from("creator_assets")
      .update({ status: newStatus })
      .eq("id", assetId);

    if (updateError) {
      setError(updateError.message);
      loadAssets();
    }
  }

  function handleSaved(updated) {
    setAssets((prev) => prev.map((a) => (a.id === updated.id ? { ...a, ...updated } : a)));
    setManagingAsset((prev) => (prev && prev.id === updated.id ? { ...prev, ...updated } : prev));
  }

  function handleExportCsv() {
    const csv = toCsv(CSV_COLUMNS, filtered);
    downloadCsv(`creator_assets_${todayDateString()}.csv`, csv);
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">創作者廣告＆素材</h1>
        <p className="mt-1 text-sm text-muted">
          所有創作者的廣告素材項目一覽，可依投放狀態管理與追蹤洞察報告。
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="flex rounded-lg border border-border bg-card p-1">
            {VIEWS.map((v) => (
              <button
                key={v.key}
                type="button"
                onClick={() => setView(v.key)}
                className={`rounded-md px-3 py-1.5 text-sm font-medium ${
                  view === v.key
                    ? "bg-accent text-accent-foreground"
                    : "text-muted hover:text-foreground"
                }`}
              >
                {v.label}
              </button>
            ))}
          </div>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="依創作者／素材名稱／廣告代碼搜尋…"
            className="w-64 rounded-lg border border-border bg-card px-3 py-1.5 text-sm outline-none focus:border-accent"
          />
        </div>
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
      ) : view === "kanban" ? (
        <AssetKanban
          assets={filtered}
          onStatusChange={handleStatusChange}
          onManage={setManagingAsset}
        />
      ) : view === "table" ? (
        <AssetsTable assets={filtered} onManage={setManagingAsset} />
      ) : (
        <AssetsCalendarView assets={filtered} onManage={setManagingAsset} />
      )}

      {managingAsset ? (
        <AssetManageModal
          key={managingAsset.id}
          asset={managingAsset}
          onClose={() => setManagingAsset(null)}
          onSaved={handleSaved}
        />
      ) : null}
    </div>
  );
}
