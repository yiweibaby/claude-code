"use client";

import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { todayDateString } from "@/lib/date";
import { toCsv, downloadCsv } from "@/lib/csv";
import KanbanBoard from "@/components/creators/KanbanBoard";
import CreatorTable from "@/components/creators/CreatorTable";
import CreatorForm from "@/components/creators/CreatorForm";

const SELECT_QUERY = `*, creator_assets ( *, asset_insights ( * ) )`;

const CSV_COLUMNS = [
  { label: "姓名", value: (c) => c.name },
  { label: "平台", value: (c) => c.platform },
  { label: "粉絲數", value: (c) => c.followers },
  { label: "標籤", value: (c) => (c.tags || []).join("、") },
  { label: "合作階段", value: (c) => c.stage },
  { label: "報價", value: (c) => c.deal_price },
  { label: "合作商品", value: (c) => c.deal_product },
  { label: "合作內容", value: (c) => c.deal_content },
  { label: "下一步待辦", value: (c) => c.next_action },
  { label: "最後異動日期", value: (c) => c.status_changed_at },
  { label: "廣告授權狀態", value: (c) => c.ad_license_status },
  { label: "廣告授權期限", value: (c) => c.ad_license_duration },
  { label: "廣告授權備註", value: (c) => c.ad_license_note },
  { label: "素材授權狀態", value: (c) => c.asset_license_status },
  { label: "素材授權期限", value: (c) => c.asset_license_duration },
  { label: "素材授權備註", value: (c) => c.asset_license_note },
];

export default function CreatorsPage() {
  const [view, setView] = useState("kanban");
  const [creators, setCreators] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editingCreator, setEditingCreator] = useState(null);

  async function loadCreators() {
    const { data, error: fetchError } = await supabase
      .from("creators")
      .select(SELECT_QUERY)
      .order("created_at", { ascending: false });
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

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return creators;
    return creators.filter((c) => c.name?.toLowerCase().includes(q));
  }, [creators, search]);

  async function handleStageChange(creatorId, newStage) {
    const creator = creators.find((c) => c.id === creatorId);
    if (!creator || creator.stage === newStage) return;
    const changedAt = todayDateString();

    setCreators((prev) =>
      prev.map((c) =>
        c.id === creatorId ? { ...c, stage: newStage, status_changed_at: changedAt } : c
      )
    );

    const { error: updateError } = await supabase
      .from("creators")
      .update({ stage: newStage, status_changed_at: changedAt })
      .eq("id", creatorId);

    if (updateError) {
      setError(updateError.message);
      loadCreators();
    }
  }

  function handleSaved(saved) {
    setCreators((prev) => {
      const exists = prev.some((c) => c.id === saved.id);
      if (exists) {
        return prev.map((c) => (c.id === saved.id ? { ...c, ...saved } : c));
      }
      return [{ ...saved, creator_assets: [] }, ...prev];
    });
  }

  function handleExportCsv() {
    const csv = toCsv(CSV_COLUMNS, filtered);
    downloadCsv(`creators_${todayDateString()}.csv`, csv);
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">創作者</h1>
          <p className="mt-1 text-sm text-muted">
            管理創作者名單、合作進度與廣告／素材授權。
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditingCreator(null);
            setFormOpen(true);
          }}
          className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-accent-foreground hover:opacity-90"
        >
          + 新增創作者
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="flex rounded-lg border border-border bg-card p-1">
            <button
              type="button"
              onClick={() => setView("kanban")}
              className={`rounded-md px-3 py-1.5 text-sm font-medium ${
                view === "kanban"
                  ? "bg-accent text-accent-foreground"
                  : "text-muted hover:text-foreground"
              }`}
            >
              看板檢視
            </button>
            <button
              type="button"
              onClick={() => setView("table")}
              className={`rounded-md px-3 py-1.5 text-sm font-medium ${
                view === "table"
                  ? "bg-accent text-accent-foreground"
                  : "text-muted hover:text-foreground"
              }`}
            >
              表格檢視
            </button>
          </div>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="依姓名搜尋…"
            className="w-56 rounded-lg border border-border bg-card px-3 py-1.5 text-sm outline-none focus:border-accent"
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
        <KanbanBoard creators={filtered} onStageChange={handleStageChange} />
      ) : (
        <CreatorTable creators={filtered} />
      )}

      {formOpen ? (
        <CreatorForm
          key={editingCreator?.id || "new"}
          creator={editingCreator}
          onClose={() => setFormOpen(false)}
          onSaved={handleSaved}
        />
      ) : null}
    </div>
  );
}
