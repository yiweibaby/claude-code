"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { formatDateTime } from "@/lib/date";

export default function NotesTimeline({ table, foreignKey, recordId, notes, onNotesChange }) {
  const [draft, setDraft] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleAdd() {
    const text = draft.trim();
    if (!text) return;
    setSaving(true);
    setError("");
    const { data, error: insertError } = await supabase
      .from(table)
      .insert({ [foreignKey]: recordId, text })
      .select()
      .single();
    setSaving(false);
    if (insertError) {
      setError(insertError.message);
      return;
    }
    onNotesChange([data, ...notes]);
    setDraft("");
  }

  async function handleDelete(id) {
    if (!confirm("確定要刪除這則備註嗎？")) return;
    const { error: deleteError } = await supabase.from(table).delete().eq("id", id);
    if (deleteError) {
      setError(deleteError.message);
      return;
    }
    onNotesChange(notes.filter((n) => n.id !== id));
  }

  return (
    <div className="space-y-4">
      {error ? (
        <p className="rounded-md bg-rose-50 px-3 py-1.5 text-xs text-rose-700">
          {error}
        </p>
      ) : null}
      <div className="flex gap-2">
        <textarea
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          rows={2}
          placeholder="新增溝通紀錄…"
          className="flex-1 rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-accent"
        />
        <button
          type="button"
          onClick={handleAdd}
          disabled={saving}
          className="shrink-0 rounded-lg bg-accent px-4 py-2 text-sm font-medium text-accent-foreground hover:opacity-90 disabled:opacity-60"
        >
          新增
        </button>
      </div>

      {notes.length === 0 ? (
        <p className="rounded-lg border border-dashed border-border p-4 text-center text-sm text-muted">
          尚無溝通紀錄
        </p>
      ) : (
        <ul className="space-y-3 border-l border-border pl-4">
          {notes.map((note) => (
            <li key={note.id} className="relative">
              <span className="absolute -left-[21px] top-1.5 h-2 w-2 rounded-full bg-accent" />
              <div className="flex items-start justify-between gap-3 rounded-lg bg-background p-3">
                <div className="min-w-0">
                  <p className="whitespace-pre-wrap text-sm text-foreground">
                    {note.text}
                  </p>
                  <p className="mt-1 text-xs text-muted">
                    {formatDateTime(note.created_at)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDelete(note.id)}
                  className="shrink-0 text-xs text-muted hover:text-rose-600"
                >
                  刪除
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
