"use client";

import { useState } from "react";
import { STAGES } from "@/lib/creatorConstants";
import { GripIcon } from "@/components/icons";

const inputClass =
  "w-full rounded-lg border border-border bg-background px-3 py-1.5 text-sm outline-none focus:border-accent";

export default function SopCard({ item, onChange, onDelete, onDragStart, onDragOver, onDrop }) {
  const [canDrag, setCanDrag] = useState(false);

  function toggleStage(stage) {
    const stages = (item.stages || []).includes(stage)
      ? item.stages.filter((s) => s !== stage)
      : [...(item.stages || []), stage];
    onChange({ stages });
  }

  return (
    <div
      draggable={canDrag}
      onDragStart={(e) => onDragStart(e, item.id)}
      onDragEnd={() => setCanDrag(false)}
      onDragOver={onDragOver}
      onDrop={(e) => onDrop(e, item.id)}
      className="rounded-xl border border-border bg-card p-4"
    >
      <div className="mb-3 flex items-center justify-between">
        <button
          type="button"
          onMouseDown={() => setCanDrag(true)}
          className="cursor-grab rounded p-1 text-muted hover:bg-background hover:text-foreground active:cursor-grabbing"
          aria-label="拖曳排序"
          title="拖曳排序"
        >
          <GripIcon className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={onDelete}
          className="text-xs text-muted hover:text-rose-600"
        >
          刪除
        </button>
      </div>

      <label className="mb-3 block">
        <span className="mb-1 block text-xs text-muted">主題</span>
        <input
          type="text"
          value={item.title || ""}
          onChange={(e) => onChange({ title: e.target.value })}
          className={inputClass}
        />
      </label>

      <div className="mb-3">
        <span className="mb-1 block text-xs text-muted">適用階段</span>
        <div className="flex flex-wrap gap-2">
          {STAGES.map((stage) => {
            const checked = (item.stages || []).includes(stage);
            return (
              <label
                key={stage}
                className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs ${
                  checked
                    ? "border-accent bg-accent/10 text-accent"
                    : "border-border text-muted"
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleStage(stage)}
                  className="h-3.5 w-3.5 accent-[#c2760a]"
                />
                {stage}
              </label>
            );
          })}
        </div>
      </div>

      <label className="mb-3 block">
        <span className="mb-1 block text-xs text-muted">說明文字（會自動偵測網址）</span>
        <textarea
          value={item.content || ""}
          onChange={(e) => onChange({ content: e.target.value })}
          rows={3}
          className={inputClass}
        />
      </label>

      <label className="block">
        <span className="mb-1 block text-xs text-muted">
          訊息套版（選填，有填才會顯示「複製」按鈕）
        </span>
        <textarea
          value={item.template || ""}
          onChange={(e) => onChange({ template: e.target.value })}
          rows={3}
          className={inputClass}
        />
      </label>
    </div>
  );
}
