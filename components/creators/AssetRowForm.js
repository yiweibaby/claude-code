"use client";

import { useState } from "react";
import {
  ASSET_TYPE_PRESETS,
  ASSET_TYPE_OTHER,
  ASSET_STATUS_OPTIONS,
} from "@/lib/creatorConstants";

const inputClass =
  "w-full rounded-lg border border-border bg-card px-3 py-1.5 text-sm outline-none focus:border-accent";

function initAssetType(assetType) {
  if (!assetType) return { select: "貼文", custom: "" };
  if (ASSET_TYPE_PRESETS.includes(assetType)) {
    return { select: assetType, custom: "" };
  }
  return { select: ASSET_TYPE_OTHER, custom: assetType };
}

export default function AssetRowForm({ initialValues, onSave, onCancel, saving }) {
  const initType = initAssetType(initialValues?.asset_type);
  const [form, setForm] = useState({
    link: initialValues?.link || "",
    asset_name: initialValues?.asset_name || "",
    short_link: initialValues?.short_link || "",
    ad_code: initialValues?.ad_code || "",
    utm: initialValues?.utm || "",
    assetTypeSelect: initType.select,
    assetTypeCustom: initType.custom,
    status: initialValues?.status || "待投放",
    planned_platform: initialValues?.planned_platform || "",
    start_date: initialValues?.start_date || "",
    end_date: initialValues?.end_date || "",
    is_permanent: initialValues?.is_permanent || false,
    review_note: initialValues?.review_note || "",
  });
  const [error, setError] = useState("");

  function set(patch) {
    setForm((prev) => ({ ...prev, ...patch }));
  }

  function handleSave() {
    if (!form.link.trim() && !form.ad_code.trim() && !form.asset_name.trim()) {
      setError("內容連結、廣告代碼、素材名稱至少要填一個");
      return;
    }
    setError("");
    const asset_type =
      form.assetTypeSelect === ASSET_TYPE_OTHER
        ? form.assetTypeCustom.trim() || ASSET_TYPE_OTHER
        : form.assetTypeSelect;

    onSave({
      link: form.link.trim() || null,
      asset_name: form.asset_name.trim() || null,
      short_link: form.short_link.trim() || null,
      ad_code: form.ad_code.trim() || null,
      utm: form.utm.trim() || null,
      asset_type,
      status: form.status,
      planned_platform: form.planned_platform.trim() || null,
      start_date: form.start_date || null,
      end_date: form.is_permanent ? null : form.end_date || null,
      is_permanent: form.is_permanent,
      review_note: form.review_note.trim() || null,
    });
  }

  return (
    <div className="space-y-3 rounded-lg border border-accent/40 bg-background p-4">
      {error ? (
        <p className="rounded-md bg-rose-50 px-3 py-1.5 text-xs text-rose-700">
          {error}
        </p>
      ) : null}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Field label="內容連結（選填）">
          <input
            type="text"
            value={form.link}
            onChange={(e) => set({ link: e.target.value })}
            className={inputClass}
          />
        </Field>
        <Field label="素材名稱">
          <input
            type="text"
            value={form.asset_name}
            onChange={(e) => set({ asset_name: e.target.value })}
            className={inputClass}
          />
        </Field>
        <Field label="短連結">
          <input
            type="text"
            value={form.short_link}
            onChange={(e) => set({ short_link: e.target.value })}
            className={inputClass}
          />
        </Field>
        <Field label="廣告代碼">
          <input
            type="text"
            value={form.ad_code}
            onChange={(e) => set({ ad_code: e.target.value })}
            className={inputClass}
          />
        </Field>
        <Field label="UTM">
          <input
            type="text"
            value={form.utm}
            onChange={(e) => set({ utm: e.target.value })}
            className={inputClass}
          />
        </Field>
        <Field label="預計發布平台">
          <input
            type="text"
            value={form.planned_platform}
            onChange={(e) => set({ planned_platform: e.target.value })}
            className={inputClass}
          />
        </Field>
        <Field label="素材類型">
          <div className="flex gap-2">
            <select
              value={form.assetTypeSelect}
              onChange={(e) => set({ assetTypeSelect: e.target.value })}
              className={inputClass}
            >
              {ASSET_TYPE_PRESETS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
              <option value={ASSET_TYPE_OTHER}>{ASSET_TYPE_OTHER}</option>
            </select>
            {form.assetTypeSelect === ASSET_TYPE_OTHER ? (
              <input
                type="text"
                value={form.assetTypeCustom}
                onChange={(e) => set({ assetTypeCustom: e.target.value })}
                placeholder="自訂類型"
                className={inputClass}
              />
            ) : null}
          </div>
        </Field>
        <Field label="狀態">
          <select
            value={form.status}
            onChange={(e) => set({ status: e.target.value })}
            className={inputClass}
          >
            {ASSET_STATUS_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </Field>
        <Field label="投放開始日期">
          <input
            type="date"
            value={form.start_date}
            onChange={(e) => set({ start_date: e.target.value })}
            className={inputClass}
          />
        </Field>
        <Field label="投放結束日期">
          <div className="space-y-1.5">
            <input
              type="date"
              value={form.end_date}
              disabled={form.is_permanent}
              onChange={(e) => set({ end_date: e.target.value })}
              className={`${inputClass} disabled:opacity-50`}
            />
            <label className="flex items-center gap-2 text-xs text-muted">
              <input
                type="checkbox"
                checked={form.is_permanent}
                onChange={(e) =>
                  set({
                    is_permanent: e.target.checked,
                    end_date: e.target.checked ? "" : form.end_date,
                  })
                }
                className="h-3.5 w-3.5 rounded border-border accent-[#c2760a]"
              />
              永久投放
            </label>
          </div>
        </Field>
      </div>
      <Field label="備註">
        <textarea
          value={form.review_note}
          onChange={(e) => set({ review_note: e.target.value })}
          rows={2}
          className={inputClass}
        />
      </Field>
      <div className="flex justify-end gap-2 pt-1">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg border border-border px-3 py-1.5 text-sm text-muted hover:bg-card"
        >
          取消
        </button>
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="rounded-lg bg-accent px-4 py-1.5 text-sm font-medium text-accent-foreground hover:opacity-90 disabled:opacity-60"
        >
          {saving ? "儲存中…" : "儲存素材"}
        </button>
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs text-muted">{label}</span>
      {children}
    </label>
  );
}
