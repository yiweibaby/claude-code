"use client";

import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import SopCard from "@/components/sop/SopCard";
import SopOverview from "@/components/sop/SopOverview";

export default function SopPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [savingAll, setSavingAll] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");
  const [overviewOpen, setOverviewOpen] = useState(false);

  async function loadItems() {
    const { data, error: fetchError } = await supabase
      .from("sop_items")
      .select("*")
      .order("sort_order", { ascending: true });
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
    const q = search.trim().toLowerCase();
    if (!q) return items;
    return items.filter((i) => i.title?.toLowerCase().includes(q));
  }, [items, search]);

  function updateItem(id, patch) {
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, ...patch } : i)));
  }

  async function handleDelete(id) {
    if (!confirm("確定要刪除這個 SOP 項目嗎？")) return;
    const { error: deleteError } = await supabase.from("sop_items").delete().eq("id", id);
    if (deleteError) {
      setError(deleteError.message);
      return;
    }
    setItems((prev) => prev.filter((i) => i.id !== id));
  }

  async function handleAdd() {
    const { data, error: insertError } = await supabase
      .from("sop_items")
      .insert({
        title: "新的 SOP 項目",
        stages: [],
        content: "",
        template: null,
        sort_order: items.length,
      })
      .select()
      .single();
    if (insertError) {
      setError(insertError.message);
      return;
    }
    setItems((prev) => [...prev, data]);
  }

  async function handleSaveAll() {
    setSavingAll(true);
    setError("");
    const results = await Promise.all(
      items.map((item) =>
        supabase
          .from("sop_items")
          .update({
            title: item.title,
            stages: item.stages,
            content: item.content,
            template: item.template,
          })
          .eq("id", item.id)
      )
    );
    setSavingAll(false);
    const failed = results.find((r) => r.error);
    if (failed) {
      setError(failed.error.message);
      return;
    }
    setSavedMsg("已儲存全部");
    setTimeout(() => setSavedMsg(""), 2000);
  }

  function handleDragStart(e, id) {
    e.dataTransfer.setData("text/plain", id);
    e.dataTransfer.effectAllowed = "move";
  }

  function handleDragOver(e) {
    e.preventDefault();
  }

  async function handleDrop(e, targetId) {
    e.preventDefault();
    const draggedId = e.dataTransfer.getData("text/plain");
    if (!draggedId || draggedId === targetId) return;

    const list = [...items];
    const fromIndex = list.findIndex((i) => i.id === draggedId);
    const toIndex = list.findIndex((i) => i.id === targetId);
    if (fromIndex === -1 || toIndex === -1) return;
    const [moved] = list.splice(fromIndex, 1);
    list.splice(toIndex, 0, moved);
    const reordered = list.map((item, idx) => ({ ...item, sort_order: idx }));
    setItems(reordered);

    const results = await Promise.all(
      reordered.map((item) =>
        supabase.from("sop_items").update({ sort_order: item.sort_order }).eq("id", item.id)
      )
    );
    const failed = results.find((r) => r.error);
    if (failed) {
      setError(failed.error.message);
      loadItems();
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">合作SOP設定</h1>
          <p className="mt-1 text-sm text-muted">
            依合作階段設定標準作業流程與訊息套版，卡片可拖曳排序。
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setOverviewOpen(true)}
            className="rounded-lg border border-border bg-card px-4 py-2 text-sm font-medium text-foreground hover:bg-background"
          >
            查看完整SOP總覽
          </button>
          <button
            type="button"
            onClick={handleSaveAll}
            disabled={savingAll}
            className="rounded-lg border border-accent px-4 py-2 text-sm font-medium text-accent hover:bg-accent/10 disabled:opacity-60"
          >
            {savingAll ? "儲存中…" : "一鍵儲存全部"}
          </button>
          <button
            type="button"
            onClick={handleAdd}
            className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-accent-foreground hover:opacity-90"
          >
            + 新增SOP項目
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="依主題搜尋…"
          className="w-64 rounded-lg border border-border bg-card px-3 py-1.5 text-sm outline-none focus:border-accent"
        />
        {savedMsg ? <span className="text-sm font-medium text-accent">{savedMsg}</span> : null}
      </div>

      {error ? (
        <p className="rounded-md bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>
      ) : null}

      {loading ? (
        <p className="text-sm text-muted">載入中…</p>
      ) : filtered.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border bg-card p-10 text-center text-sm text-muted">
          尚無 SOP 項目
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filtered.map((item) => (
            <SopCard
              key={item.id}
              item={item}
              onChange={(patch) => updateItem(item.id, patch)}
              onDelete={() => handleDelete(item.id)}
              onDragStart={handleDragStart}
              onDragOver={handleDragOver}
              onDrop={handleDrop}
            />
          ))}
        </div>
      )}

      {overviewOpen ? <SopOverview onClose={() => setOverviewOpen(false)} /> : null}
    </div>
  );
}
