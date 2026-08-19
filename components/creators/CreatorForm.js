"use client";

import { useEffect, useRef, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { todayDateString, formatDate } from "@/lib/date";
import {
  STAGES,
  LICENSE_STATUS_OPTIONS,
  PLATFORM_SUGGESTIONS,
} from "@/lib/creatorConstants";
import Modal from "@/components/Modal";
import TagInput from "@/components/creators/TagInput";
import LinkListInput from "@/components/LinkListInput";
import ContentGenerator from "@/components/creators/ContentGenerator";
import AssetsManager from "@/components/creators/AssetsManager";

const inputClass =
  "w-full rounded-lg border border-border bg-background px-3 py-1.5 text-sm outline-none focus:border-accent";

function emptyForm() {
  return {
    name: "",
    platform: "",
    followers: "",
    social_links: [""],
    tags: [],
    stage: STAGES[0],
    deal_content: "",
    deal_product: "",
    deal_price: "",
    ad_license_status: "不可授權",
    ad_license_duration: "",
    ad_license_note: "",
    asset_license_status: "不可授權",
    asset_license_duration: "",
    asset_license_note: "",
    next_action: "",
  };
}

function creatorToForm(creator) {
  return {
    name: creator.name || "",
    platform: creator.platform || "",
    followers: creator.followers ?? "",
    social_links: creator.social_links?.length ? creator.social_links : [""],
    tags: creator.tags || [],
    stage: creator.stage || STAGES[0],
    deal_content: creator.deal_content || "",
    deal_product: creator.deal_product || "",
    deal_price: creator.deal_price ?? "",
    ad_license_status: creator.ad_license_status || "不可授權",
    ad_license_duration: creator.ad_license_duration || "",
    ad_license_note: creator.ad_license_note || "",
    asset_license_status: creator.asset_license_status || "不可授權",
    asset_license_duration: creator.asset_license_duration || "",
    asset_license_note: creator.asset_license_note || "",
    next_action: creator.next_action || "",
  };
}

export default function CreatorForm({ creator, onClose, onSaved, initialExpandAssets }) {
  const isEdit = Boolean(creator?.id);
  const [form, setForm] = useState(() => (creator ? creatorToForm(creator) : emptyForm()));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [assetsExpanded, setAssetsExpanded] = useState(() => Boolean(initialExpandAssets));
  const assetsRef = useRef(null);

  useEffect(() => {
    if (initialExpandAssets && assetsRef.current) {
      assetsRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function set(patch) {
    setForm((prev) => ({ ...prev, ...patch }));
  }

  function appendDealContent(block) {
    setForm((prev) => ({
      ...prev,
      deal_content: prev.deal_content.trim()
        ? `${prev.deal_content}\n\n${block}`
        : block,
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.name.trim()) {
      setError("請輸入姓名");
      return;
    }
    setSaving(true);
    setError("");

    const payload = {
      name: form.name.trim(),
      platform: form.platform.trim() || null,
      followers: form.followers === "" ? null : Number(form.followers),
      social_links: form.social_links.map((l) => l.trim()).filter(Boolean),
      tags: form.tags,
      stage: form.stage,
      deal_content: form.deal_content.trim() || null,
      deal_product: form.deal_product.trim() || null,
      deal_price: form.deal_price === "" ? null : Number(form.deal_price),
      ad_license_status: form.ad_license_status,
      ad_license_duration: form.ad_license_duration.trim() || null,
      ad_license_note: form.ad_license_note.trim() || null,
      asset_license_status: form.asset_license_status,
      asset_license_duration: form.asset_license_duration.trim() || null,
      asset_license_note: form.asset_license_note.trim() || null,
      next_action: form.next_action.trim() || null,
    };

    if (isEdit && form.stage !== creator.stage) {
      payload.status_changed_at = todayDateString();
    }

    let result;
    if (isEdit) {
      result = await supabase
        .from("creators")
        .update(payload)
        .eq("id", creator.id)
        .select()
        .single();
    } else {
      result = await supabase.from("creators").insert(payload).select().single();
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
    <Modal open onClose={onClose} widthClass="max-w-3xl">
      <form onSubmit={handleSubmit} className="max-h-[90vh] overflow-y-auto p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-foreground">
            {isEdit ? "編輯創作者" : "新增創作者"}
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
          <Field label="姓名" required>
            <input
              type="text"
              value={form.name}
              onChange={(e) => set({ name: e.target.value })}
              className={inputClass}
              required
            />
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="平台">
              <input
                list="platform-suggestions"
                type="text"
                value={form.platform}
                onChange={(e) => set({ platform: e.target.value })}
                className={inputClass}
              />
              <datalist id="platform-suggestions">
                {PLATFORM_SUGGESTIONS.map((p) => (
                  <option key={p} value={p} />
                ))}
              </datalist>
            </Field>
            <Field label="粉絲數">
              <input
                type="number"
                min="0"
                value={form.followers}
                onChange={(e) => set({ followers: e.target.value })}
                className={inputClass}
              />
            </Field>
          </div>

          <Field label="自媒體平台連結">
            <LinkListInput
              value={form.social_links}
              onChange={(v) => set({ social_links: v })}
            />
          </Field>

          <Field label="標籤">
            <TagInput value={form.tags} onChange={(v) => set({ tags: v })} />
          </Field>

          <Field label="合作階段">
            <select
              value={form.stage}
              onChange={(e) => set({ stage: e.target.value })}
              className={inputClass}
            >
              {STAGES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </Field>

          <ContentGenerator onGenerate={appendDealContent} />

          <Field label="合作內容">
            <textarea
              value={form.deal_content}
              onChange={(e) => set({ deal_content: e.target.value })}
              rows={6}
              className={inputClass}
            />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="合作商品">
              <input
                type="text"
                value={form.deal_product}
                onChange={(e) => set({ deal_product: e.target.value })}
                className={inputClass}
              />
            </Field>
            <Field label="合作報價">
              <input
                type="number"
                min="0"
                value={form.deal_price}
                onChange={(e) => set({ deal_price: e.target.value })}
                className={inputClass}
              />
            </Field>
          </div>

          <div className="rounded-lg border border-border bg-background p-4">
            <p className="mb-3 text-sm font-medium text-foreground">廣告＆素材授權</p>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <p className="text-xs font-medium text-muted">廣告授權</p>
                <select
                  value={form.ad_license_status}
                  onChange={(e) => set({ ad_license_status: e.target.value })}
                  className={inputClass}
                >
                  {LICENSE_STATUS_OPTIONS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  placeholder="期限"
                  value={form.ad_license_duration}
                  onChange={(e) => set({ ad_license_duration: e.target.value })}
                  className={inputClass}
                />
                <input
                  type="text"
                  placeholder="備註"
                  value={form.ad_license_note}
                  onChange={(e) => set({ ad_license_note: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div className="space-y-2">
                <p className="text-xs font-medium text-muted">素材授權</p>
                <select
                  value={form.asset_license_status}
                  onChange={(e) => set({ asset_license_status: e.target.value })}
                  className={inputClass}
                >
                  {LICENSE_STATUS_OPTIONS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  placeholder="期限"
                  value={form.asset_license_duration}
                  onChange={(e) => set({ asset_license_duration: e.target.value })}
                  className={inputClass}
                />
                <input
                  type="text"
                  placeholder="備註"
                  value={form.asset_license_note}
                  onChange={(e) => set({ asset_license_note: e.target.value })}
                  className={inputClass}
                />
              </div>
            </div>
          </div>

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
              {isEdit ? formatDate(creator.status_changed_at) : "建立後自動設定為今天"}
            </p>
          </Field>

          <div ref={assetsRef} className="rounded-lg border border-border">
            <button
              type="button"
              onClick={() => setAssetsExpanded((v) => !v)}
              className="flex w-full items-center justify-between px-4 py-3 text-sm font-medium text-foreground"
            >
              <span>廣告與素材</span>
              <span className="text-muted">{assetsExpanded ? "收合 ▲" : "展開 ▼"}</span>
            </button>
            {assetsExpanded ? (
              <div className="border-t border-border p-4">
                {isEdit ? (
                  <AssetsManager creatorId={creator.id} />
                ) : (
                  <p className="text-sm text-muted">
                    請先儲存創作者資料，儲存後即可新增廣告與素材項目。
                  </p>
                )}
              </div>
            ) : null}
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
