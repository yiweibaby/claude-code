"use client";

export default function LinkListInput({ value, onChange }) {
  function updateAt(index, newValue) {
    const next = [...value];
    next[index] = newValue;
    onChange(next);
  }

  function removeAt(index) {
    const next = value.filter((_, i) => i !== index);
    onChange(next.length ? next : [""]);
  }

  function addRow() {
    onChange([...value, ""]);
  }

  return (
    <div className="space-y-2">
      {value.map((link, index) => (
        <div key={index} className="flex gap-2">
          <input
            type="url"
            value={link}
            onChange={(e) => updateAt(index, e.target.value)}
            placeholder="https://..."
            className="flex-1 rounded-lg border border-border bg-background px-3 py-1.5 text-sm outline-none focus:border-accent"
          />
          <button
            type="button"
            onClick={() => removeAt(index)}
            className="rounded-lg border border-border px-2.5 text-sm text-muted hover:bg-background"
            aria-label="移除連結"
          >
            ×
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={addRow}
        className="rounded-lg border border-dashed border-border px-3 py-1.5 text-sm text-muted hover:border-accent hover:text-accent"
      >
        + 新增連結
      </button>
    </div>
  );
}
