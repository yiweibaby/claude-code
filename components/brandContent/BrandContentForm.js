"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { BRAND_CONTENT_TYPES } from "@/lib/brandContentConstants";
import { PLATFORM_SUGGESTIONS } from "@/lib/creatorConstants";
import Modal from "@/components/Modal";
import StatusButtons from "@/components/brandContent/StatusButtons";

const inputClass =
  "w-full rounded-lg border border-border bg-background px-3 py-1.5 text-sm outline-none focus:border-accent";

function contentToForm(content) {
  return {
    title: content.title || "",
    type: content.type || BRAND_CONTENT_TYPES[0],
    brand: content.brand || "",
    content: content.content || "",
    asset_link: content.asset_link || "",
    platform: content.platform || "",
    scheduled_date: content.scheduled_date || "",
    status: content.status || "草稿",
    reach: content.reach ?? "",
    engagement: content.engagement ?? "",
    conversions: content.conversions ?? "",
  };
}

function emptyForm() {
  return contentToForm({});
}

export default function BrandContentForm({ content, onClose, onSaved }) {
  const isEdit = Boolean(content?.id);
  const [form, setForm] = useState(() =>
    content ? contentToForm(content) : emptyForm()
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function set(patch) {
    setForm((prev) => ({ ...prev, ...patch }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.title.trim()) {
      setError("請輸入標題");
      return;
    }
    setSaving(true);
    setError("");

    const payload = {
      title: form.title.trim(),
      type: form.type,
      brand: form.brand.trim() || null,
      content: form.content.trim() || null,
      asset_link: form.asset_link.trim() || null,
      platform: form.platform.trim() || null,
      scheduled_date: form.scheduled_date || null,
      status: form.status,
      reach: form.reach === "" ? null : Number(form.reach),
      engagement: form.engagement === "" ? null : Number(form.engagement),
      conversions: form.conversions === "" ? null : Number(form.conversions),
    };

    let result;
    if (isEdit) {
      result = await supabase
        .from("brand_content")
        .update(payload)
        .eq("id", content.id)
        .select()
        .single();
    } else {
      result = await supabase.from("brand_content").insert(payload).select().single();
    }

    setSaving(false);
    if (result.error) {
      setError(result.error.message);
      return;
    }
    onSaved(result.data);
    onClose();
  }

  return (
    <Modal open onClose={onClose} widthClass="max-w-xl">
      <form onSubmit={handleSubmit} className="max-h-[90vh] overflow-y-auto p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-foreground">
            {isEdit ? "編輯內容" : "新增內容"}
          </h2>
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

        <div className="space-y-5">
          <Field label="標題" required>
            <input
              type="text"
              value={form.title}
              onChange={(e) => set({ title: e.target.value })}
              className={inputClass}
              required
            />
          </Field>

          <Field label="內容類型">
            <div className="flex gap-2">
              {BRAND_CONTENT_TYPES.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => set({ type: t })}
                  className={`rounded-lg border px-3 py-1.5 text-sm font-medium ${
                    form.type === t
                      ? "border-accent bg-accent text-accent-foreground"
                      : "border-border text-muted hover:bg-background"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </Field>

          <Field label="品牌／系列">
            <input
              type="text"
              value={form.brand}
              onChange={(e) => set({ brand: e.target.value })}
              className={inputClass}
            />
          </Field>

          <Field label="文案內容">
            <textarea
              value={form.content}
              onChange={(e) => set({ content: e.target.value })}
              rows={6}
              className={inputClass}
            />
          </Field>

          <Field label="搭配素材連結">
            <input
              type="text"
              value={form.asset_link}
              onChange={(e) => set({ asset_link: e.target.value })}
              placeholder="https://..."
              className={inputClass}
            />
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="平台">
              <input
                list="platform-suggestions-brand"
                type="text"
                value={form.platform}
                onChange={(e) => set({ platform: e.target.value })}
                className={inputClass}
              />
              <datalist id="platform-suggestions-brand">
                {PLATFORM_SUGGESTIONS.map((p) => (
                  <option key={p} value={p} />
                ))}
              </datalist>
            </Field>
            <Field label="排定日期">
              <input
                type="date"
                value={form.scheduled_date}
                onChange={(e) => set({ scheduled_date: e.target.value })}
                className={inputClass}
              />
            </Field>
          </div>

          <Field label="審核狀態">
            <StatusButtons value={form.status} onChange={(s) => set({ status: s })} />
          </Field>

          <div className="grid grid-cols-3 gap-3">
            <Field label="觸及">
              <input
                type="number"
                min="0"
                value={form.reach}
                onChange={(e) => set({ reach: e.target.value })}
                className={inputClass}
              />
            </Field>
            <Field label="互動">
              <input
                type="number"
                min="0"
                value={form.engagement}
                onChange={(e) => set({ engagement: e.target.value })}
                className={inputClass}
              />
            </Field>
            <Field label="轉換">
              <input
                type="number"
                min="0"
                value={form.conversions}
                onChange={(e) => set({ conversions: e.target.value })}
                className={inputClass}
              />
            </Field>
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-2 border-t border-border pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-border px-4 py-2 text-sm text-muted hover:bg-background"
          >
            取消
          </button>
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-accent px-5 py-2 text-sm font-medium text-accent-foreground hover:opacity-90 disabled:opacity-60"
          >
            {saving ? "儲存中…" : "儲存"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function Field({ label, required, children }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-foreground">
        {label}
        {required ? <span className="text-rose-600"> *</span> : null}
      </span>
      {children}
    </label>
  );
}
