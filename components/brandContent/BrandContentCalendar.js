"use client";

import Calendar from "@/components/Calendar";
import { BRAND_CONTENT_STATUS_STYLES } from "@/lib/brandContentConstants";

export default function BrandContentCalendar({ items, onEdit }) {
  return (
    <Calendar
      items={items}
      getDateKey={(item) => item.scheduled_date}
      renderItem={(item) => (
        <button
          type="button"
          onClick={() => onEdit(item)}
          className={`block w-full truncate rounded px-1.5 py-0.5 text-left text-[11px] hover:opacity-80 ${
            BRAND_CONTENT_STATUS_STYLES[item.status] || "bg-gray-100 text-gray-700"
          }`}
          title={item.title}
        >
          {item.title}
        </button>
      )}
    />
  );
}
