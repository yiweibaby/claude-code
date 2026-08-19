"use client";

import { useState } from "react";
import CreatorCard from "@/components/creators/CreatorCard";
import { STAGE_STYLES } from "@/lib/creatorConstants";

export default function KanbanColumn({ stage, creators, onDragStart, onDrop }) {
  const [isOver, setIsOver] = useState(false);

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setIsOver(true);
      }}
      onDragLeave={() => setIsOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setIsOver(false);
        onDrop(e, stage);
      }}
      className={`flex w-72 shrink-0 flex-col rounded-xl border bg-background/60 ${
        isOver ? "border-accent" : "border-border"
      }`}
    >
      <div className="flex items-center justify-between px-3 py-2.5">
        <span
          className={`rounded-full px-2.5 py-1 text-xs font-medium ${
            STAGE_STYLES[stage] || "bg-gray-100 text-gray-700"
          }`}
        >
          {stage}
        </span>
        <span className="text-xs text-muted">{creators.length}</span>
      </div>
      <div className="flex-1 space-y-2 overflow-y-auto px-2 pb-3">
        {creators.length === 0 ? (
          <p className="rounded-lg border border-dashed border-border p-4 text-center text-xs text-muted">
            尚無創作者
          </p>
        ) : (
          creators.map((creator) => (
            <CreatorCard key={creator.id} creator={creator} onDragStart={onDragStart} />
          ))
        )}
      </div>
    </div>
  );
}
