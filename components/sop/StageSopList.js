"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import LinkifiedText from "@/components/LinkifiedText";
import CopyButton from "@/components/CopyButton";

export default function StageSopList({ stage, onOpenOverview }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      const { data, error: fetchError } = await supabase
        .from("sop_items")
        .select("*")
        .contains("stages", [stage])
        .order("sort_order", { ascending: true });
      if (!active) return;
      if (fetchError) setError(fetchError.message);
      else setItems(data || []);
      setLoading(false);
    }
    load();
    return () => {
      active = false;
    };
  }, [stage]);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-xs text-muted">目前階段：{stage}</p>
        <button
          type="button"
          onClick={onOpenOverview}
          className="rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-foreground hover:bg-background"
        >
          查看完整SOP總覽
        </button>
      </div>

      {error ? (
        <p className="rounded-md bg-rose-50 px-3 py-1.5 text-xs text-rose-700">{error}</p>
      ) : null}

      {loading ? (
        <p className="text-sm text-muted">載入中…</p>
      ) : items.length === 0 ? (
        <p className="rounded-lg border border-dashed border-border p-4 text-center text-sm text-muted">
          此階段尚無 SOP 項目
        </p>
      ) : (
        <div className="space-y-2">
          {items.map((item) => (
            <div key={item.id} className="rounded-lg border border-border bg-background p-3">
              <p className="text-sm font-medium text-foreground">{item.title}</p>
              {item.content ? (
                <LinkifiedText text={item.content} className="mt-1 text-sm text-muted" />
              ) : null}
              {item.template ? (
                <div className="mt-2 flex items-start justify-between gap-2 rounded-md bg-card p-2">
                  <p className="whitespace-pre-wrap text-xs text-foreground">
                    {item.template}
                  </p>
                  <CopyButton text={item.template} />
                </div>
              ) : null}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
