"use client";

import { BRAND_CONTENT_STATUSES } from "@/lib/brandContentConstants";

export default function StatusButtons({ value, onChange }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {BRAND_CONTENT_STATUSES.map((s) => (
        <button
          key={s}
          type="button"
          onClick={() => onChange(s)}
          className={`rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${
            value === s
              ? "border-accent bg-accent text-accent-foreground"
              : "border-border text-muted hover:bg-background"
          }`}
        >
          {s}
        </button>
      ))}
    </div>
  );
}
