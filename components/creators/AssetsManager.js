"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { formatDate } from "@/lib/date";
import AssetRowForm from "@/components/creators/AssetRowForm";

export default function AssetsManager({ creatorId }) {
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [savingId, setSavingId] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      const { data, error: fetchError } = await supabase
        .from("creator_assets")
        .select("*")
        .eq("creator_id", creatorId)
        .order("created_at", { ascending: false });
      if (!active) return;
      if (fetchError) {
        setError(fetchError.message);
      } else {
        setAssets(data || []);
      }
      setLoading(false);
    }
    load();
    return () => {
      active = false;
    };
  }, [creatorId]);

  async function handleCreate(values) {
    setSavingId("new");
    const { data, error: insertError } = await supabase
      .from("creator_assets")
      .insert({ ...values, creator_id: creatorId })
      .select()
      .single();
    setSavingId(null);
    if (insertError) {
      setError(insertError.message);
      return;
    }
    setAssets((prev) => [data, ...prev]);
    setAdding(false);
  }

  async function handleUpdate(id, values) {
    setSavingId(id);
    const { data, error: updateError } = await supabase
      .from("creator_assets")
      .update(values)
      .eq("id", id)
      .select()
      .single();
    setSavingId(null);
    if (updateError) {
      setError(updateError.message);
      return;
    }
    setAssets((prev) => prev.map((a) => (a.id === id ? data : a)));
    setEditingId(null);
  }

  async function handleDelete(id) {
    if (!confirm("確定要刪除這筆素材嗎？")) return;
    const { error: deleteError } = await supabase
      .from("creator_assets")
      .delete()
      .eq("id", id);
    if (deleteError) {
      setError(deleteError.message);
      return;
    }
    setAssets((prev) => prev.filter((a) => a.id !== id));
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-foreground">
          廣告與素材項目（{assets.length}）
        </p>
        {!adding ? (
          <button
            type="button"
            onClick={() => setAdding(true)}
            className="rounded-lg border border-accent px-3 py-1.5 text-sm font-medium text-accent hover:bg-accent/10"
          >
            + 新增素材
          </button>
        ) : null}
      </div>

      {error ? (
        <p className="rounded-md bg-rose-50 px-3 py-1.5 text-xs text-rose-700">
          {error}
        </p>
      ) : null}

      {adding ? (
        <AssetRowForm
          saving={savingId === "new"}
          onSave={handleCreate}
          onCancel={() => setAdding(false)}
        />
      ) : null}

      {loading ? (
        <p className="text-sm text-muted">載入中…</p>
      ) : assets.length === 0 && !adding ? (
        <p className="rounded-lg border border-dashed border-border p-4 text-center text-sm text-muted">
          尚無素材項目
        </p>
      ) : (
        <div className="space-y-2">
          {assets.map((asset) =>
            editingId === asset.id ? (
              <AssetRowForm
                key={asset.id}
                initialValues={asset}
                saving={savingId === asset.id}
                onSave={(values) => handleUpdate(asset.id, values)}
                onCancel={() => setEditingId(null)}
              />
            ) : (
              <div
                key={asset.id}
                className="flex items-start justify-between gap-3 rounded-lg border border-border bg-background p-3"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-medium text-foreground">
                      {asset.asset_name || asset.link || asset.ad_code || "（未命名素材）"}
                    </span>
                    <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-700">
                      {asset.asset_type}
                    </span>
                    <span className="rounded-full bg-accent/10 px-2 py-0.5 text-xs text-accent">
                      {asset.status}
                    </span>
                  </div>
                  <p className="truncate text-xs text-muted">
                    {asset.planned_platform ? `${asset.planned_platform}・` : ""}
                    {formatDate(asset.start_date)} ～{" "}
                    {asset.is_permanent ? "永久投放" : formatDate(asset.end_date)}
                  </p>
                  {asset.link ? (
                    <a
                      href={asset.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block truncate text-xs text-accent hover:underline"
                    >
                      {asset.link}
                    </a>
                  ) : null}
                </div>
                <div className="flex shrink-0 gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingId(asset.id)}
                    className="rounded-lg border border-border px-2.5 py-1 text-xs text-foreground hover:bg-card"
                  >
                    編輯
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(asset.id)}
                    className="rounded-lg border border-border px-2.5 py-1 text-xs text-rose-600 hover:bg-rose-50"
                  >
                    刪除
                  </button>
                </div>
              </div>
            )
          )}
        </div>
      )}
    </div>
  );
}
