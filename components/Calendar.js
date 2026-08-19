"use client";

import { useMemo, useState } from "react";
import { buildMonthGrid, WEEKDAY_LABELS } from "@/lib/calendarUtils";

export default function Calendar({ items, getDateKey, renderItem }) {
  const today = new Date();
  const [cursor, setCursor] = useState(new Date(today.getFullYear(), today.getMonth(), 1));

  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const weeks = useMemo(() => buildMonthGrid(year, month), [year, month]);
  const todayKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(
    today.getDate()
  ).padStart(2, "0")}`;

  const itemsByDate = useMemo(() => {
    const map = {};
    items.forEach((item) => {
      const key = getDateKey(item);
      if (!key) return;
      if (!map[key]) map[key] = [];
      map[key].push(item);
    });
    return map;
  }, [items, getDateKey]);

  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <div className="mb-3 flex items-center justify-between">
        <button
          type="button"
          onClick={() => setCursor(new Date(year, month - 1, 1))}
          className="rounded-lg border border-border px-3 py-1.5 text-sm text-foreground hover:bg-background"
        >
          ← 上個月
        </button>
        <p className="text-sm font-medium text-foreground">
          {year} 年 {month + 1} 月
        </p>
        <button
          type="button"
          onClick={() => setCursor(new Date(year, month + 1, 1))}
          className="rounded-lg border border-border px-3 py-1.5 text-sm text-foreground hover:bg-background"
        >
          下個月 →
        </button>
      </div>

      <div className="grid grid-cols-7 gap-px overflow-hidden rounded-lg border border-border bg-border text-xs">
        {WEEKDAY_LABELS.map((label) => (
          <div key={label} className="bg-background px-2 py-1.5 text-center text-muted">
            {label}
          </div>
        ))}
        {weeks.flat().map((cell) => (
          <div
            key={cell.key}
            className={`min-h-[96px] space-y-1 bg-card p-1.5 ${
              cell.inMonth ? "" : "bg-background/60"
            }`}
          >
            <p
              className={`text-[11px] ${
                cell.key === todayKey
                  ? "inline-flex h-5 w-5 items-center justify-center rounded-full bg-accent text-accent-foreground"
                  : cell.inMonth
                    ? "text-muted"
                    : "text-muted/50"
              }`}
            >
              {cell.day}
            </p>
            <div className="space-y-1">
              {(itemsByDate[cell.key] || []).map((item, i) => (
                <div key={i}>{renderItem(item)}</div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
