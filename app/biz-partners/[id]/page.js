"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import { formatDate } from "@/lib/date";
import { formatNumber } from "@/lib/creatorAggregate";
import { PARTNER_STAGE_STYLES } from "@/lib/bizPartnerConstants";
import PartnerForm from "@/components/bizPartners/PartnerForm";
import NotesTimeline from "@/components/NotesTimeline";

export default function PartnerDetailPage() {
  const { id } = useParams();
  const [partner, setPartner] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [formOpen, setFormOpen] = useState(false);

  async function load() {
    const { data, error: fetchError } = await supabase
      .from("biz_partners")
      .select("*, biz_partner_notes ( * )")
      .eq("id", id)
      .order("created_at", { referencedTable: "biz_partner_notes", ascending: false })
      .single();
    if (fetchError) {
      setError(fetchError.message);
    } else {
      setError("");
      setPartner(data);
    }
    setLoading(false);
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (id) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (loading) {
    return <p className="text-sm text-muted">載入中…</p>;
  }

  if (error || !partner) {
    return (
      <div className="space-y-3">
        <p className="rounded-md bg-rose-50 px-3 py-2 text-sm text-rose-700">
          {error || "找不到這個合作對象"}
        </p>
        <Link href="/biz-partners" className="text-sm text-accent hover:underline">
          ← 返回異業合作列表
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Link href="/biz-partners" className="text-sm text-muted hover:text-accent">
          ← 返回異業合作列表
        </Link>
        <button
          type="button"
          onClick={() => setFormOpen(true)}
          className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-accent-foreground hover:opacity-90"
        >
          編輯資料
        </button>
      </div>

      <div className="rounded-xl border border-border bg-card p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold text-foreground">{partner.name}</h1>
            <p className="mt-1 text-sm text-muted">
              {partner.industry || "—"}
              {partner.collab_type ? `・${partner.collab_type}` : ""}
            </p>
          </div>
          <span
            className={`rounded-full px-3 py-1 text-sm font-medium ${
              PARTNER_STAGE_STYLES[partner.stage] || "bg-gray-100 text-gray-700"
            }`}
          >
            {partner.stage}
          </span>
        </div>

        <dl className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <InfoItem
            label="預算／資源價值"
            value={partner.budget_value != null ? formatNumber(partner.budget_value) : null}
          />
          <InfoItem label="最後異動日期" value={formatDate(partner.status_changed_at)} />
        </dl>

        {partner.deal_content ? (
          <div className="mt-4">
            <p className="mb-1 text-xs font-medium text-muted">合作內容</p>
            <p className="whitespace-pre-wrap rounded-lg bg-background p-3 text-sm text-foreground">
              {partner.deal_content}
            </p>
          </div>
        ) : null}

        {partner.next_action ? (
          <div className="mt-4">
            <p className="mb-1 text-xs font-medium text-muted">下一步待辦</p>
            <p className="whitespace-pre-wrap rounded-lg bg-background p-3 text-sm text-foreground">
              {partner.next_action}
            </p>
          </div>
        ) : null}
      </div>

      <Section title="窗口資訊">
        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <InfoItem label="姓名" value={partner.contact_name} />
          <InfoItem label="職稱" value={partner.contact_title} />
          <InfoItem label="聯絡方式" value={partner.contact} />
        </dl>
      </Section>

      <Section title="官網／社群連結">
        {partner.links?.length ? (
          <ul className="space-y-1.5">
            {partner.links.map((link) => (
              <li key={link}>
                <a
                  href={link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-accent hover:underline"
                >
                  {link}
                </a>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted">尚無連結</p>
        )}
      </Section>

      <Section title="溝通紀錄">
        <NotesTimeline
          table="biz_partner_notes"
          foreignKey="partner_id"
          recordId={partner.id}
          notes={partner.biz_partner_notes || []}
          onNotesChange={(notes) => setPartner({ ...partner, biz_partner_notes: notes })}
        />
      </Section>

      {formOpen ? (
        <PartnerForm
          key={partner.id}
          partner={partner}
          onClose={() => setFormOpen(false)}
          onSaved={(saved) => {
            setPartner((prev) => ({ ...prev, ...saved }));
          }}
        />
      ) : null}
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div className="rounded-xl border border-border bg-card p-6">
      <h2 className="mb-3 text-sm font-semibold text-foreground">{title}</h2>
      {children}
    </div>
  );
}

function InfoItem({ label, value }) {
  return (
    <div>
      <p className="text-xs font-medium text-muted">{label}</p>
      <p className="mt-0.5 text-sm text-foreground">{value || "—"}</p>
    </div>
  );
}
