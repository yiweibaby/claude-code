"use client";

import { useState } from "react";
import AssetCard from "@/components/creatorAssets/AssetCard";
import { ASSET_STATUS_OPTIONS } from "@/lib/creatorConstants";

function Column({ status, assets, onDragStart, onDrop, onManage }) {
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
        onDrop(e, status);
      }}
      className={`flex w-72 shrink-0 flex-col rounded-xl border bg-background/60 ${
        isOver ? "border-accent" : "border-border"
      }`}
    >
      <div className="flex items-center justify-between px-3 py-2.5">
        <span className="rounded-full bg-accent/10 px-2.5 py-1 text-xs font-medium text-accent">
          {status}
        </span>
        <span className="text-xs text-muted">{assets.length}</span>
      </div>
      <div className="flex-1 space-y-2 overflow-y-auto px-2 pb-3">
        {assets.length === 0 ? (
          <p className="rounded-lg border border-dashed border-border p-4 text-center text-xs text-muted">
            尚無素材
          </p>
        ) : (
          assets.map((asset) => (
            <AssetCard
              key={asset.id}
              asset={asset}
              onDragStart={onDragStart}
              onManage={onManage}
            />
          ))
        )}
      </div>
    </div>
  );
}

export default function AssetKanban({ assets, onStatusChange, onManage }) {
  function handleDragStart(e, assetId) {
    e.dataTransfer.setData("text/plain", assetId);
    e.dataTransfer.effectAllowed = "move";
  }

  function handleDrop(e, status) {
    const assetId = e.dataTransfer.getData("text/plain");
    if (!assetId) return;
    onStatusChange(assetId, status);
  }

  return (
    <div className="flex gap-3 overflow-x-auto pb-3">
      {ASSET_STATUS_OPTIONS.map((status) => (
        <Column
          key={status}
          status={status}
          assets={assets.filter((a) => a.status === status)}
          onDragStart={handleDragStart}
          onDrop={handleDrop}
          onManage={onManage}
        />
      ))}
    </div>
  );
}
