"use client";

import KanbanColumn from "@/components/creators/KanbanColumn";
import { STAGES } from "@/lib/creatorConstants";

export default function KanbanBoard({ creators, onStageChange }) {
  function handleDragStart(e, creatorId) {
    e.dataTransfer.setData("text/plain", creatorId);
    e.dataTransfer.effectAllowed = "move";
  }

  function handleDrop(e, stage) {
    const creatorId = e.dataTransfer.getData("text/plain");
    if (!creatorId) return;
    onStageChange(creatorId, stage);
  }

  return (
    <div className="flex gap-3 overflow-x-auto pb-3">
      {STAGES.map((stage) => (
        <KanbanColumn
          key={stage}
          stage={stage}
          creators={creators.filter((c) => c.stage === stage)}
          onDragStart={handleDragStart}
          onDrop={handleDrop}
        />
      ))}
    </div>
  );
}
