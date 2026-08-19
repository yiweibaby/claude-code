"use client";

import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { todayDateString } from "@/lib/date";
import { toCsv, downloadCsv } from "@/lib/csv";
import PartnerKanban from "@/components/bizPartners/PartnerKanban";
import PartnerTable from "@/components/bizPartners/PartnerTable";
import PartnerForm from "@/components/bizPartners/PartnerForm";

const CSV_COLUMNS = [
  { label: "公司／品牌名稱", value: (p) => p.name },
  { label: "產業類別", value: (p) => p.industry },
  { label: "合作類型", value: (p) => p.collab_type },
  { label: "窗口姓名", value: (p) => p.contact_name },
  { label: "窗口職稱", value: (p) => p.contact_title },
  { label: "聯絡方式", value: (p) => p.contact },
  { label: "官網／社群連結", value: (p) => (p.links || []).join("、") },
  { label: "合作階段", value: (p) => p.stage },
  { label: "預算／資源價值", value: (p) => p.budget_value },
  { label: "合作內容", value: (p) => p.deal_content },
  { label: "下一步待辦", value: (p) => p.next_action },
  { label: "最後異動日期", value: (p) => p.status_changed_at },
];

export default function BizPartnersPage() {
  const [view, setView] = useState("kanban");
  const [partners, setPartners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editingPartner, setEditingPartner] = useState(null);

  async function loadPartners() {
    const { data, error: fetchError } = await supabase
      .from("biz_partners")
      .select("*")
      .order("created_at", { ascending: false });
    if (fetchError) {
      setError(fetchError.message);
    } else {
      setError("");
      setPartners(data || []);
    }
    setLoading(false);
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadPartners();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return partners;
    return partners.filter((p) => p.name?.toLowerCase().includes(q));
  }, [partners, search]);

  async function handleStageChange(partnerId, newStage) {
    const partner = partners.find((p) => p.id === partnerId);
    if (!partner || partner.stage === newStage) return;
    const changedAt = todayDateString();

    setPartners((prev) =>
      prev.map((p) =>
        p.id === partnerId ? { ...p, stage: newStage, status_changed_at: changedAt } : p
      )
    );

    const { error: updateError } = await supabase
      .from("biz_partners")
      .update({ stage: newStage, status_changed_at: changedAt })
      .eq("id", partnerId);

    if (updateError) {
      setError(updateError.message);
      loadPartners();
    }
  }

  function handleSaved(saved) {
    setPartners((prev) => {
      const exists = prev.some((p) => p.id === saved.id);
      if (exists) return prev.map((p) => (p.id === saved.id ? saved : p));
      return [saved, ...prev];
    });
  }

  function handleExportCsv() {
    const csv = toCsv(CSV_COLUMNS, filtered);
    downloadCsv(`biz_partners_${todayDateString()}.csv`, csv);
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">異業合作</h1>
          <p className="mt-1 text-sm text-muted">管理異業合作對象與合作進度。</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditingPartner(null);
            setFormOpen(true);
          }}
          className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-accent-foreground hover:opacity-90"
        >
          + 新增合作對象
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
            placeholder="依名稱搜尋…"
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
        <PartnerKanban partners={filtered} onStageChange={handleStageChange} />
      ) : (
        <PartnerTable partners={filtered} />
      )}

      {formOpen ? (
        <PartnerForm
          key={editingPartner?.id || "new"}
          partner={editingPartner}
          onClose={() => setFormOpen(false)}
          onSaved={handleSaved}
        />
      ) : null}
    </div>
  );
}
