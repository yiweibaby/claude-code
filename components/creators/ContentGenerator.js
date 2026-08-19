"use client";

import { useState } from "react";
import { CONTENT_GENERATOR_DEFAULTS, COLUMN_EXTRA_LINES } from "@/lib/creatorConstants";

export default function ContentGenerator({ onGenerate }) {
  const [items, setItems] = useState(CONTENT_GENERATOR_DEFAULTS);
  const [customText, setCustomText] = useState("");

  function updateItem(key, patch) {
    setItems((prev) =>
      prev.map((item) => (item.key === key ? { ...item, ...patch } : item))
    );
  }

  function handleGenerate() {
    const lines = [];
    items.forEach((item) => {
      if (item.checked) {
        lines.push(`◆ ${item.label} ${item.qty}${item.unit}${item.suffix || ""}`);
      }
    });
    customText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .forEach((line) => lines.push(`◆ ${line}`));

    const columnChecked = items.find((item) => item.isColumn)?.checked;
    if (columnChecked) {
      lines.push(...COLUMN_EXTRA_LINES);
    }

    if (lines.length === 0) return;
    onGenerate(lines.join("\n"));
    setCustomText("");
  }

  return (
    <div className="space-y-3 rounded-lg border border-border bg-background p-4">
      <p className="text-sm font-medium text-foreground">合作內容產生器</p>
      <div className="space-y-2">
        {items.map((item) => (
          <label key={item.key} className="flex items-center gap-3 text-sm">
            <input
              type="checkbox"
              checked={item.checked}
              onChange={(e) => updateItem(item.key, { checked: e.target.checked })}
              className="h-4 w-4 rounded border-border accent-[#c2760a]"
            />
            <span className="w-24 text-foreground">{item.label}</span>
            <input
              type="number"
              min="0"
              value={item.qty}
              onChange={(e) =>
                updateItem(item.key, { qty: Number(e.target.value) })
              }
              className="w-16 rounded-lg border border-border bg-card px-2 py-1 text-sm outline-none focus:border-accent"
            />
            <span className="text-muted">{item.unit}</span>
            {item.suffix ? (
              <span className="text-xs text-muted">{item.suffix}</span>
            ) : null}
          </label>
        ))}
      </div>
      <div>
        <label className="mb-1 block text-xs text-muted">
          其他合作內容（每行算一項）
        </label>
        <textarea
          value={customText}
          onChange={(e) => setCustomText(e.target.value)}
          rows={3}
          placeholder={"例如：\n業配影片 1支"}
          className="w-full rounded-lg border border-border bg-card px-3 py-2 text-sm outline-none focus:border-accent"
        />
      </div>
      <button
        type="button"
        onClick={handleGenerate}
        className="rounded-lg bg-accent px-4 py-1.5 text-sm font-medium text-accent-foreground hover:opacity-90"
      >
        產生並加入
      </button>
    </div>
  );
}
