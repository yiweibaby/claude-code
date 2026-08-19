"use client";

import { useState } from "react";
import PartnerCard from "@/components/bizPartners/PartnerCard";
import { PARTNER_STAGES, PARTNER_STAGE_STYLES } from "@/lib/bizPartnerConstants";

function Column({ stage, partners, onDragStart, onDrop }) {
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
            PARTNER_STAGE_STYLES[stage] || "bg-gray-100 text-gray-700"
          }`}
        >
          {stage}
        </span>
        <span className="text-xs text-muted">{partners.length}</span>
      </div>
      <div className="flex-1 space-y-2 overflow-y-auto px-2 pb-3">
        {partners.length === 0 ? (
          <p className="rounded-lg border border-dashed border-border p-4 text-center text-xs text-muted">
            尚無合作對象
          </p>
        ) : (
          partners.map((partner) => (
            <PartnerCard key={partner.id} partner={partner} onDragStart={onDragStart} />
          ))
        )}
      </div>
    </div>
  );
}

export default function PartnerKanban({ partners, onStageChange }) {
  function handleDragStart(e, partnerId) {
    e.dataTransfer.setData("text/plain", partnerId);
    e.dataTransfer.effectAllowed = "move";
  }

  function handleDrop(e, stage) {
    const partnerId = e.dataTransfer.getData("text/plain");
    if (!partnerId) return;
    onStageChange(partnerId, stage);
  }

  return (
    <div className="flex gap-3 overflow-x-auto pb-3">
      {PARTNER_STAGES.map((stage) => (
        <Column
          key={stage}
          stage={stage}
          partners={partners.filter((p) => p.stage === stage)}
          onDragStart={handleDragStart}
          onDrop={handleDrop}
        />
      ))}
    </div>
  );
}
