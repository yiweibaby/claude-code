"use client";

import { useEffect, useRef, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { formatDate } from "@/lib/date";

function emptyForm() {
  return {
    report_date: "",
    likes: "",
    shares: "",
    comments: "",
    saves: "",
    views: "",
    reach: "",
  };
}

function extractStoragePath(publicUrl) {
  const marker = "/insight-images/";
  const idx = publicUrl.indexOf(marker);
  if (idx === -1) return null;
  return publicUrl.slice(idx + marker.length);
}

export default function InsightsManager({ assetId }) {
  const [insights, setInsights] = useState([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState(emptyForm());
  const [file, setFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const fileInputRef = useRef(null);

  useEffect(() => {
    let active = true;
    async function load() {
      const { data, error: fetchError } = await supabase
        .from("asset_insights")
        .select("*")
        .eq("asset_id", assetId)
        .order("report_date", { ascending: false });
      if (!active) return;
      if (fetchError) setError(fetchError.message);
      else setInsights(data || []);
      setLoading(false);
    }
    load();
    return () => {
      active = false;
    };
  }, [assetId]);

  function set(patch) {
    setForm((prev) => ({ ...prev, ...patch }));
  }

  function resetForm() {
    setForm(emptyForm());
    setFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  async function handleAdd() {
    setSaving(true);
    setError("");
    try {
      let image_url = null;
      if (file) {
        const path = `${assetId}/${Date.now()}_${file.name.replace(/\s+/g, "_")}`;
        const { error: uploadError } = await supabase.storage
          .from("insight-images")
          .upload(path, file);
        if (uploadError) throw uploadError;
        const { data: pub } = supabase.storage.from("insight-images").getPublicUrl(path);
        image_url = pub.publicUrl;
      }
      const payload = {
        asset_id: assetId,
        report_date: form.report_date || null,
        likes: form.likes === "" ? null : Number(form.likes),
        shares: form.shares === "" ? null : Number(form.shares),
        comments: form.comments === "" ? null : Number(form.comments),
        saves: form.saves === "" ? null : Number(form.saves),
        views: form.views === "" ? null : Number(form.views),
        reach: form.reach === "" ? null : Number(form.reach),
        image_url,
      };
      const { data, error: insertError } = await supabase
        .from("asset_insights")
        .insert(payload)
        .select()
        .single();
      if (insertError) throw insertError;
      setInsights((prev) => [data, ...prev]);
      resetForm();
      setAdding(false);
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(insight) {
    if (!confirm("確定要刪除這筆洞察報告嗎？")) return;
    const { error: deleteError } = await supabase
      .from("asset_insights")
      .delete()
      .eq("id", insight.id);
    if (deleteError) {
      setError(deleteError.message);
      return;
    }
    if (insight.image_url) {
      const path = extractStoragePath(insight.image_url);
      if (path) {
        supabase.storage
          .from("insight-images")
          .remove([path])
          .catch(() => {});
      }
    }
    setInsights((prev) => prev.filter((i) => i.id !== insight.id));
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-foreground">
          洞察報告（{insights.length}）
        </p>
        {!adding ? (
          <button
            type="button"
            onClick={() => setAdding(true)}
            className="rounded-lg border border-accent px-3 py-1.5 text-sm font-medium text-accent hover:bg-accent/10"
          >
            + 新增洞察報告
          </button>
        ) : null}
      </div>

      {error ? (
        <p className="rounded-md bg-rose-50 px-3 py-1.5 text-xs text-rose-700">{error}</p>
      ) : null}

      {adding ? (
        <div className="space-y-3 rounded-lg border border-accent/40 bg-background p-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <LabeledInput
              label="日期"
              type="date"
              value={form.report_date}
              onChange={(v) => set({ report_date: v })}
            />
            <LabeledInput
              label="讚"
              type="number"
              value={form.likes}
              onChange={(v) => set({ likes: v })}
            />
            <LabeledInput
              label="分享"
              type="number"
              value={form.shares}
              onChange={(v) => set({ shares: v })}
            />
            <LabeledInput
              label="留言"
              type="number"
              value={form.comments}
              onChange={(v) => set({ comments: v })}
            />
            <LabeledInput
              label="收藏"
              type="number"
              value={form.saves}
              onChange={(v) => set({ saves: v })}
            />
            <LabeledInput
              label="觀看"
              type="number"
              value={form.views}
              onChange={(v) => set({ views: v })}
            />
            <LabeledInput
              label="觸及"
              type="number"
              value={form.reach}
              onChange={(v) => set({ reach: v })}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-muted">截圖（選填）</label>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="text-sm text-foreground"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                setAdding(false);
                resetForm();
              }}
              className="rounded-lg border border-border px-3 py-1.5 text-sm text-muted hover:bg-card"
            >
              取消
            </button>
            <button
              type="button"
              onClick={handleAdd}
              disabled={saving}
              className="rounded-lg bg-accent px-4 py-1.5 text-sm font-medium text-accent-foreground hover:opacity-90 disabled:opacity-60"
            >
              {saving ? "儲存中…" : "新增"}
            </button>
          </div>
        </div>
      ) : null}

      {loading ? (
        <p className="text-sm text-muted">載入中…</p>
      ) : insights.length === 0 && !adding ? (
        <p className="rounded-lg border border-dashed border-border p-4 text-center text-sm text-muted">
          尚無洞察報告
        </p>
      ) : (
        <div className="space-y-2">
          {insights.map((insight) => (
            <div
              key={insight.id}
              className="flex items-start gap-3 rounded-lg border border-border bg-background p-3"
            >
              {insight.image_url ? (
                <a href={insight.image_url} target="_blank" rel="noopener noreferrer">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={insight.image_url}
                    alt="洞察截圖"
                    className="h-14 w-14 shrink-0 rounded object-cover"
                  />
                </a>
              ) : null}
              <div className="min-w-0 flex-1">
                <p className="text-xs text-muted">{formatDate(insight.report_date)}</p>
                <p className="text-xs text-foreground">
                  讚 {insight.likes ?? "—"}・分享 {insight.shares ?? "—"}・留言{" "}
                  {insight.comments ?? "—"}・收藏 {insight.saves ?? "—"}・觀看{" "}
                  {insight.views ?? "—"}・觸及 {insight.reach ?? "—"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleDelete(insight)}
                className="shrink-0 text-xs text-muted hover:text-rose-600"
              >
                刪除
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function LabeledInput({ label, type, value, onChange }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs text-muted">{label}</span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-border bg-card px-2 py-1.5 text-sm outline-none focus:border-accent"
      />
    </label>
  );
}
