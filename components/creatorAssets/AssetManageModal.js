"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import Modal from "@/components/Modal";
import AssetRowForm from "@/components/creators/AssetRowForm";
import InsightsManager from "@/components/creatorAssets/InsightsManager";

function LicenseLine({ label, status, duration, note }) {
  const ok = status === "可授權";
  return (
    <div>
      <div className="flex items-center gap-2">
        <span className="text-xs font-medium text-foreground">{label}</span>
        <span
          className={`rounded-full px-2 py-0.5 text-[11px] ${
            ok ? "bg-green-100 text-green-700" : "bg-gray-200 text-gray-600"
          }`}
        >
          {status}
        </span>
      </div>
      <p className="mt-0.5 text-[11px] text-muted">
        期限：{duration || "—"}・備註：{note || "—"}
      </p>
    </div>
  );
}

export default function AssetManageModal({ asset, onClose, onSaved }) {
  const creator = asset.creators || {};
  const [saveMsg, setSaveMsg] = useState("");

  async function handleSave(values) {
    const { data, error } = await supabase
      .from("creator_assets")
      .update(values)
      .eq("id", asset.id)
      .select()
      .single();
    if (error) {
      setSaveMsg(`儲存失敗：${error.message}`);
      return;
    }
    setSaveMsg("已儲存");
    onSaved({ ...asset, ...data });
    setTimeout(() => setSaveMsg(""), 2000);
  }

  return (
    <Modal open onClose={onClose} widthClass="max-w-2xl">
      <div className="max-h-[90vh] overflow-y-auto p-6">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-foreground">管理素材</h2>
            <p className="text-sm text-muted">{creator.name}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-muted hover:text-foreground"
            aria-label="關閉"
          >
            ×
          </button>
        </div>

        <div className="mb-5 rounded-lg border border-amber-200 bg-amber-50 p-4">
          <p className="mb-2 text-sm font-medium text-foreground">授權狀態提醒</p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <LicenseLine
              label="廣告授權"
              status={creator.ad_license_status}
              duration={creator.ad_license_duration}
              note={creator.ad_license_note}
            />
            <LicenseLine
              label="素材授權"
              status={creator.asset_license_status}
              duration={creator.asset_license_duration}
              note={creator.asset_license_note}
            />
          </div>
        </div>

        {saveMsg ? (
          <p className="mb-3 text-xs font-medium text-accent">{saveMsg}</p>
        ) : null}

        <AssetRowForm initialValues={asset} onSave={handleSave} onCancel={onClose} />

        <div className="mt-6 border-t border-border pt-5">
          <InsightsManager assetId={asset.id} />
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-border px-4 py-2 text-sm text-muted hover:bg-background"
          >
            關閉
          </button>
        </div>
      </div>
    </Modal>
  );
}
