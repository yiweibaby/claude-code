"use client";

import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { todayDateString } from "@/lib/date";
import { toCsv, downloadCsv } from "@/lib/csv";
import { BRAND_CONTENT_TYPES } from "@/lib/brandContentConstants";
import BrandContentTable from "@/components/brandContent/BrandContentTable";
import BrandContentCalendar from "@/components/brandContent/BrandContentCalendar";
import BrandContentForm from "@/components/brandContent/BrandContentForm";

const TABS = [{ key: "all", label: "全部" }, ...BRAND_CONTENT_TYPES.map((t) => ({ key: t, label: t }))];

const CSV_COLUMNS = [
  { label: "標題", value: (c) => c.title },
  { label: "內容類型", value: (c) => c.type },
  { label: "品牌／系列", value: (c) => c.brand },
  { label: "文案內容", value: (c) => c.content },
  { label: "搭配素材連結", value: (c) => c.asset_link },
  { label: "平台", value: (c) => c.platform },
  { label: "排定日期", value: (c) => c.scheduled_date },
  { label: "審核狀態", value: (c) => c.status },
  { label: "觸及", value: (c) => c.reach },
  { label: "互動", value: (c) => c.engagement },
  { label: "轉換", value: (c) => c.conversions },
];

export default function BrandContentPage() {
  const [tab, setTab] = useState("all");
  const [view, setView] = useState("table");
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  async function loadItems() {
    const { data, error: fetchError } = await supabase
      .from("brand_content")
      .select("*")
      .order("created_at", { ascending: false });
    if (fetchError) {
      setError(fetchError.message);
    } else {
      setError("");
      setItems(data || []);
    }
    setLoading(false);
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadItems();
  }, []);

  const filtered = useMemo(() => {
    let list = items;
    if (tab !== "all") list = list.filter((i) => i.type === tab);
    const q = search.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (i) =>
          i.title?.toLowerCase().includes(q) || i.brand?.toLowerCase().includes(q)
      );
    }
    return list;
  }, [items, tab, search]);

  function handleSaved(saved) {
    setItems((prev) => {
      const exists = prev.some((i) => i.id === saved.id);
      if (exists) return prev.map((i) => (i.id === saved.id ? saved : i));
      return [saved, ...prev];
    });
  }

  async function handleStatusChange(id, status) {
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, status } : i)));
    const { error: updateError } = await supabase
      .from("brand_content")
      .update({ status })
      .eq("id", id);
    if (updateError) {
      setError(updateError.message);
      loadItems();
    }
  }

  async function handleDelete(id) {
    if (!confirm("確定要刪除這筆內容嗎？")) return;
    const { error: deleteError } = await supabase.from("brand_content").delete().eq("id", id);
    if (deleteError) {
      setError(deleteError.message);
      return;
    }
    setItems((prev) => prev.filter((i) => i.id !== id));
  }

  function handleExportCsv() {
    const csv = toCsv(CSV_COLUMNS, filtered);
    downloadCsv(`brand_content_${todayDateString()}.csv`, csv);
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">品牌內容</h1>
          <p className="mt-1 text-sm text-muted">管理品牌自有的社群貼文與投放廣告文案。</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditingItem(null);
            setFormOpen(true);
          }}
          className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-accent-foreground hover:opacity-90"
        >
          + 新增內容
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex rounded-lg border border-border bg-card p-1">
          {TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={`rounded-md px-3 py-1.5 text-sm font-medium ${
                tab === t.key
                  ? "bg-accent text-accent-foreground"
                  : "text-muted hover:text-foreground"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <div className="flex rounded-lg border border-border bg-card p-1">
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
            <button
              type="button"
              onClick={() => setView("calendar")}
              className={`rounded-md px-3 py-1.5 text-sm font-medium ${
                view === "calendar"
                  ? "bg-accent text-accent-foreground"
                  : "text-muted hover:text-foreground"
              }`}
            >
              行事曆
            </button>
          </div>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="依標題／品牌搜尋…"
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
      ) : view === "table" ? (
        <BrandContentTable
          items={filtered}
          onStatusChange={handleStatusChange}
          onEdit={(item) => {
            setEditingItem(item);
            setFormOpen(true);
          }}
          onDelete={handleDelete}
        />
      ) : (
        <BrandContentCalendar
          items={filtered}
          onEdit={(item) => {
            setEditingItem(item);
            setFormOpen(true);
          }}
        />
      )}

      {formOpen ? (
        <BrandContentForm
          key={editingItem?.id || "new"}
          content={editingItem}
          onClose={() => setFormOpen(false)}
          onSaved={handleSaved}
        />
      ) : null}
    </div>
  );
}
