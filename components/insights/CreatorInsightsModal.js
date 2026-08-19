"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { ASSET_TYPE_PRESETS, ASSET_TYPE_OTHER } from "@/lib/creatorConstants";
import Modal from "@/components/Modal";
import InsightsManager from "@/components/creatorAssets/InsightsManager";

const inputClass =
  "w-full rounded-lg border border-border bg-background px-3 py-1.5 text-sm outline-none focus:border-accent";

const QUICK_ADD_TYPES = [...ASSET_TYPE_PRESETS, ASSET_TYPE_OTHER];

export default function CreatorInsightsModal({ creatorId, onClose }) {
  const [creator, setCreator] = useState(null);
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [shortLink, setShortLink] = useState("");
  const [shortLinkClicks, setShortLinkClicks] = useState("");
  const [savingLink, setSavingLink] = useState(false);
  const [linkSaved, setLinkSaved] = useState(false);

  const [addType, setAddType] = useState("限時動態");
  const [addLink, setAddLink] = useState("");
  const [adding, setAdding] = useState(false);

  const [managingAssetId, setManagingAssetId] = useState(null);

  async function load() {
    const { data, error: fetchError } = await supabase
      .from("creators")
      .select(
        "id, name, short_link, short_link_clicks, creator_assets ( *, asset_insights ( id ) )"
      )
      .eq("id", creatorId)
      .single();
    if (fetchError) {
      setError(fetchError.message);
    } else {
      setError("");
      setCreator(data);
      setAssets(data.creator_assets || []);
      setShortLink(data.short_link || "");
      setShortLinkClicks(data.short_link_clicks ?? "");
    }
    setLoading(false);
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [creatorId]);

  async function handleSaveLink() {
    setSavingLink(true);
    setError("");
    const { data, error: updateError } = await supabase
      .from("creators")
      .update({
        short_link: shortLink.trim() || null,
        short_link_clicks: shortLinkClicks === "" ? null : Number(shortLinkClicks),
      })
      .eq("id", creatorId)
      .select()
      .single();
    setSavingLink(false);
    if (updateError) {
      setError(updateError.message);
      return;
    }
    setCreator((prev) => ({ ...prev, ...data }));
    setLinkSaved(true);
    setTimeout(() => setLinkSaved(false), 1500);
  }

  function nextSerial(type) {
    return assets.filter((a) => a.asset_type === type).length + 1;
  }

  const computedStatus = addType === "限時動態" ? "非投放素材" : "待投放";

  async function handleQuickAdd() {
    setAdding(true);
    setError("");
    const asset_name = `${addType}-${nextSerial(addType)}`;
    const { data, error: insertError } = await supabase
      .from("creator_assets")
      .insert({
        creator_id: creatorId,
        asset_name,
        asset_type: addType,
        status: computedStatus,
        link: addLink.trim() || null,
      })
      .select()
      .single();
    setAdding(false);
    if (insertError) {
      setError(insertError.message);
      return;
    }
    setAssets((prev) => [{ ...data, asset_insights: [] }, ...prev]);
    setAddLink("");
  }

  function handleCloseManage() {
    setManagingAssetId(null);
    load();
  }

  if (loading) {
    return (
      <Modal open onClose={onClose} widthClass="max-w-2xl">
        <div className="p-6 text-sm text-muted">載入中…</div>
      </Modal>
    );
  }

  return (
    <Modal open onClose={onClose} widthClass="max-w-2xl">
      <div className="max-h-[90vh] overflow-y-auto p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-foreground">{creator?.name}</h2>
          <button
            type="button"
            onClick={onClose}
            className="text-muted hover:text-foreground"
            aria-label="關閉"
          >
            ×
          </button>
        </div>

        {error ? (
          <p className="mb-4 rounded-md bg-rose-50 px-3 py-1.5 text-xs text-rose-700">
            {error}
          </p>
        ) : null}

        <div className="mb-5 rounded-lg border border-border bg-background p-4">
          <p className="mb-3 text-sm font-medium text-foreground">短連結</p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-xs text-muted">短連結</span>
              <input
                type="text"
                value={shortLink}
                onChange={(e) => setShortLink(e.target.value)}
                className={inputClass}
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs text-muted">短連結點擊數</span>
              <input
                type="number"
                min="0"
                value={shortLinkClicks}
                onChange={(e) => setShortLinkClicks(e.target.value)}
                className={inputClass}
              />
            </label>
          </div>
          <div className="mt-3 flex items-center gap-2">
            <button
              type="button"
              onClick={handleSaveLink}
              disabled={savingLink}
              className="rounded-lg bg-accent px-4 py-1.5 text-sm font-medium text-accent-foreground hover:opacity-90 disabled:opacity-60"
            >
              {savingLink ? "儲存中…" : "儲存"}
            </button>
            {linkSaved ? <span className="text-xs text-accent">已儲存</span> : null}
          </div>
        </div>

        <div className="mb-3 rounded-lg border border-accent/40 bg-background p-4">
          <p className="mb-3 text-sm font-medium text-foreground">＋ 新增素材</p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <label className="block">
              <span className="mb-1 block text-xs text-muted">類型</span>
              <select
                value={addType}
                onChange={(e) => setAddType(e.target.value)}
                className={inputClass}
              >
                {QUICK_ADD_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-xs text-muted">狀態（自動）</span>
              <p className="rounded-lg border border-border bg-card px-3 py-1.5 text-sm text-muted">
                {computedStatus}
              </p>
            </label>
            <label className="block">
              <span className="mb-1 block text-xs text-muted">連結（選填）</span>
              <input
                type="text"
                value={addLink}
                onChange={(e) => setAddLink(e.target.value)}
                className={inputClass}
              />
            </label>
          </div>
          <button
            type="button"
            onClick={handleQuickAdd}
            disabled={adding}
            className="mt-3 rounded-lg bg-accent px-4 py-1.5 text-sm font-medium text-accent-foreground hover:opacity-90 disabled:opacity-60"
          >
            {adding ? "新增中…" : "新增素材"}
          </button>
        </div>

        <div className="space-y-2">
          <p className="text-sm font-medium text-foreground">素材與洞察報告狀態</p>
          {assets.length === 0 ? (
            <p className="rounded-lg border border-dashed border-border p-4 text-center text-sm text-muted">
              尚無素材
            </p>
          ) : (
            assets.map((asset) => {
              const filled = (asset.asset_insights || []).length;
              return (
                <div
                  key={asset.id}
                  className="flex items-center justify-between gap-3 rounded-lg border border-border bg-background p-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">
                      {asset.asset_name || asset.asset_type}
                    </p>
                    <p className="text-xs text-muted">
                      {asset.asset_type}・{asset.status}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs ${
                        filled > 0
                          ? "bg-green-50 text-green-700"
                          : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {filled > 0 ? `已填寫 ${filled} 筆` : "尚未填寫"}
                    </span>
                    <button
                      type="button"
                      onClick={() => setManagingAssetId(asset.id)}
                      className="rounded-lg border border-accent px-2.5 py-1 text-xs font-medium text-accent hover:bg-accent/10"
                    >
                      管理洞察報告
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {managingAssetId ? (
        <Modal open onClose={handleCloseManage} widthClass="max-w-xl">
          <div className="max-h-[85vh] overflow-y-auto p-6">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-semibold text-foreground">管理洞察報告</h3>
              <button
                type="button"
                onClick={handleCloseManage}
                className="text-muted hover:text-foreground"
                aria-label="關閉"
              >
                ×
              </button>
            </div>
            <InsightsManager assetId={managingAssetId} />
          </div>
        </Modal>
      ) : null}
    </Modal>
  );
}
