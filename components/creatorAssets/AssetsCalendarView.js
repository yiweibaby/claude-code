"use client";

import Calendar from "@/components/Calendar";

export default function AssetsCalendarView({ assets, onManage }) {
  return (
    <Calendar
      items={assets}
      getDateKey={(asset) => asset.start_date}
      renderItem={(asset) => {
        const creator = asset.creators || {};
        return (
          <button
            type="button"
            onClick={() => onManage(asset)}
            className="block w-full truncate rounded bg-accent/10 px-1.5 py-0.5 text-left text-[11px] text-accent hover:bg-accent/20"
            title={`${creator.name || ""}・${asset.asset_name || asset.asset_type}`}
          >
            {creator.name ? `${creator.name}・` : ""}
            {asset.asset_name || asset.asset_type}
          </button>
        );
      }}
    />
  );
}
