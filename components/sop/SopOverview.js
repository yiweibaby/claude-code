"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { STAGES } from "@/lib/creatorConstants";
import Modal from "@/components/Modal";
import LinkifiedText from "@/components/LinkifiedText";
import CopyButton from "@/components/CopyButton";

export default function SopOverview({ onClose }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      const { data, error: fetchError } = await supabase
        .from("sop_items")
        .select("*")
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
  }, []);

  const groups = STAGES.map((stage) => ({
    stage,
    items: items.filter((i) => (i.stages || []).includes(stage)),
  })).filter((g) => g.items.length > 0);

  return (
    <Modal open onClose={onClose} widthClass="max-w-3xl">
      <div className="max-h-[90vh] overflow-y-auto p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-foreground">完整 SOP 總覽</h2>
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

        {loading ? (
          <p className="text-sm text-muted">載入中…</p>
        ) : groups.length === 0 ? (
          <p className="rounded-lg border border-dashed border-border p-8 text-center text-sm text-muted">
            尚無 SOP 項目
          </p>
        ) : (
          <div className="space-y-6">
            {groups.map(({ stage, items: stageItems }) => (
              <div key={stage}>
                <p className="mb-2 text-sm font-semibold text-accent">{stage}</p>
                <div className="space-y-2">
                  {stageItems.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-lg border border-border bg-background p-3"
                    >
                      <p className="text-sm font-medium text-foreground">{item.title}</p>
                      {item.content ? (
                        <LinkifiedText
                          text={item.content}
                          className="mt-1 text-sm text-muted"
                        />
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
              </div>
            ))}
          </div>
        )}
      </div>
    </Modal>
  );
}
