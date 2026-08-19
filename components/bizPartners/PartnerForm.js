"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { todayDateString, formatDate } from "@/lib/date";
import {
  PARTNER_STAGES,
  INDUSTRY_OPTIONS,
  COLLAB_TYPE_OPTIONS,
} from "@/lib/bizPartnerConstants";
import Modal from "@/components/Modal";
import LinkListInput from "@/components/LinkListInput";

const inputClass =
  "w-full rounded-lg border border-border bg-background px-3 py-1.5 text-sm outline-none focus:border-accent";

function emptyForm() {
  return {
    name: "",
    industry: INDUSTRY_OPTIONS[0],
    collab_type: COLLAB_TYPE_OPTIONS[0],
    contact_name: "",
    contact_title: "",
    contact: "",
    links: [""],
    stage: PARTNER_STAGES[0],
    budget_value: "",
    deal_content: "",
    next_action: "",
  };
}

function partnerToForm(partner) {
  return {
    name: partner.name || "",
    industry: partner.industry || INDUSTRY_OPTIONS[0],
    collab_type: partner.collab_type || COLLAB_TYPE_OPTIONS[0],
    contact_name: partner.contact_name || "",
    contact_title: partner.contact_title || "",
    contact: partner.contact || "",
    links: partner.links?.length ? partner.links : [""],
    stage: partner.stage || PARTNER_STAGES[0],
    budget_value: partner.budget_value ?? "",
    deal_content: partner.deal_content || "",
    next_action: partner.next_action || "",
  };
}

export default function PartnerForm({ partner, onClose, onSaved }) {
  const isEdit = Boolean(partner?.id);
  const [form, setForm] = useState(() =>
    partner ? partnerToForm(partner) : emptyForm()
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function set(patch) {
    setForm((prev) => ({ ...prev, ...patch }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.name.trim()) {
      setError("請輸入公司／品牌名稱");
      return;
    }
    setSaving(true);
    setError("");

    const payload = {
      name: form.name.trim(),
      industry: form.industry || null,
      collab_type: form.collab_type || null,
      contact_name: form.contact_name.trim() || null,
      contact_title: form.contact_title.trim() || null,
      contact: form.contact.trim() || null,
      links: form.links.map((l) => l.trim()).filter(Boolean),
      stage: form.stage,
      budget_value: form.budget_value === "" ? null : Number(form.budget_value),
      deal_content: form.deal_content.trim() || null,
      next_action: form.next_action.trim() || null,
    };

    if (isEdit && form.stage !== partner.stage) {
      payload.status_changed_at = todayDateString();
    }

    let result;
    if (isEdit) {
      result = await supabase
        .from("biz_partners")
        .update(payload)
        .eq("id", partner.id)
        .select()
        .single();
    } else {
      result = await supabase.from("biz_partners").insert(payload).select().single();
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
    <Modal open onClose={onClose} widthClass="max-w-2xl">
      <form onSubmit={handleSubmit} className="max-h-[90vh] overflow-y-auto p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-foreground">
            {isEdit ? "編輯合作對象" : "新增合作對象"}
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
          <Field label="公司／品牌名稱" required>
            <input
              type="text"
              value={form.name}
              onChange={(e) => set({ name: e.target.value })}
              className={inputClass}
              required
            />
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="產業類別">
              <select
                value={form.industry}
                onChange={(e) => set({ industry: e.target.value })}
                className={inputClass}
              >
                {INDUSTRY_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="合作類型">
              <select
                value={form.collab_type}
                onChange={(e) => set({ collab_type: e.target.value })}
                className={inputClass}
              >
                {COLLAB_TYPE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </Field>
          </div>

          <div className="rounded-lg border border-border bg-background p-4">
            <p className="mb-3 text-sm font-medium text-foreground">窗口資訊</p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <Field label="姓名">
                <input
                  type="text"
                  value={form.contact_name}
                  onChange={(e) => set({ contact_name: e.target.value })}
                  className={inputClass}
                />
              </Field>
              <Field label="職稱">
                <input
                  type="text"
                  value={form.contact_title}
                  onChange={(e) => set({ contact_title: e.target.value })}
                  className={inputClass}
                />
              </Field>
              <Field label="聯絡方式">
                <input
                  type="text"
                  value={form.contact}
                  onChange={(e) => set({ contact: e.target.value })}
                  className={inputClass}
                />
              </Field>
            </div>
          </div>

          <Field label="官網／社群連結">
            <LinkListInput value={form.links} onChange={(v) => set({ links: v })} />
          </Field>

          <Field label="合作階段">
            <select
              value={form.stage}
              onChange={(e) => set({ stage: e.target.value })}
              className={inputClass}
            >
              {PARTNER_STAGES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </Field>

          <Field label="預算／資源價值">
            <input
              type="number"
              min="0"
              value={form.budget_value}
              onChange={(e) => set({ budget_value: e.target.value })}
              className={inputClass}
            />
          </Field>

          <Field label="合作內容">
            <textarea
              value={form.deal_content}
              onChange={(e) => set({ deal_content: e.target.value })}
              rows={5}
              className={inputClass}
            />
          </Field>

          <Field label="下一步待辦">
            <textarea
              value={form.next_action}
              onChange={(e) => set({ next_action: e.target.value })}
              rows={2}
              className={inputClass}
            />
          </Field>

          <Field label="狀態異動日期">
            <p className="rounded-lg border border-border bg-background px-3 py-1.5 text-sm text-muted">
              {isEdit ? formatDate(partner.status_changed_at) : "建立後自動設定為今天"}
            </p>
          </Field>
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
