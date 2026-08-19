"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import { formatDate } from "@/lib/date";
import { formatNumber } from "@/lib/creatorAggregate";
import { STAGE_STYLES } from "@/lib/creatorConstants";
import CreatorForm from "@/components/creators/CreatorForm";
import NotesTimeline from "@/components/NotesTimeline";
import StageSopList from "@/components/sop/StageSopList";
import SopOverview from "@/components/sop/SopOverview";

export default function CreatorDetailPage() {
  const { id } = useParams();
  const [creator, setCreator] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [expandAssets, setExpandAssets] = useState(false);
  const [sopOverviewOpen, setSopOverviewOpen] = useState(false);

  async function load() {
    const { data, error: fetchError } = await supabase
      .from("creators")
      .select("*, creator_notes ( * ), creator_assets ( * )")
      .eq("id", id)
      .order("created_at", { referencedTable: "creator_notes", ascending: false })
      .single();
    if (fetchError) {
      setError(fetchError.message);
    } else {
      setError("");
      setCreator(data);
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

  if (error || !creator) {
    return (
      <div className="space-y-3">
        <p className="rounded-md bg-rose-50 px-3 py-2 text-sm text-rose-700">
          {error || "找不到這位創作者"}
        </p>
        <Link href="/creators" className="text-sm text-accent hover:underline">
          ← 返回創作者列表
        </Link>
      </div>
    );
  }

  const assets = creator.creator_assets || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Link href="/creators" className="text-sm text-muted hover:text-accent">
          ← 返回創作者列表
        </Link>
        <button
          type="button"
          onClick={() => {
            setExpandAssets(false);
            setFormOpen(true);
          }}
          className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-accent-foreground hover:opacity-90"
        >
          編輯資料
        </button>
      </div>

      <div className="rounded-xl border border-border bg-card p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold text-foreground">{creator.name}</h1>
            <p className="mt-1 text-sm text-muted">
              {creator.platform || "—"}
              {creator.followers != null
                ? `・${formatNumber(creator.followers)} 粉絲`
                : ""}
            </p>
          </div>
          <span
            className={`rounded-full px-3 py-1 text-sm font-medium ${
              STAGE_STYLES[creator.stage] || "bg-gray-100 text-gray-700"
            }`}
          >
            {creator.stage}
          </span>
        </div>

        {creator.tags?.length ? (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {creator.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-accent/10 px-2.5 py-1 text-xs text-accent"
              >
                {tag}
              </span>
            ))}
          </div>
        ) : null}

        <dl className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <InfoItem label="合作商品" value={creator.deal_product} />
          <InfoItem
            label="合作報價"
            value={creator.deal_price != null ? formatNumber(creator.deal_price) : null}
          />
          <InfoItem label="最後異動日期" value={formatDate(creator.status_changed_at)} />
        </dl>

        {creator.deal_content ? (
          <div className="mt-4">
            <p className="mb-1 text-xs font-medium text-muted">合作內容</p>
            <p className="whitespace-pre-wrap rounded-lg bg-background p-3 text-sm text-foreground">
              {creator.deal_content}
            </p>
          </div>
        ) : null}

        {creator.next_action ? (
          <div className="mt-4">
            <p className="mb-1 text-xs font-medium text-muted">下一步待辦</p>
            <p className="whitespace-pre-wrap rounded-lg bg-background p-3 text-sm text-foreground">
              {creator.next_action}
            </p>
          </div>
        ) : null}
      </div>

      <Section title="自媒體平台連結">
        {creator.social_links?.length ? (
          <ul className="space-y-1.5">
            {creator.social_links.map((link) => (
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

      <Section title="合作SOP提醒">
        <StageSopList
          stage={creator.stage}
          onOpenOverview={() => setSopOverviewOpen(true)}
        />
      </Section>

      <Section title="廣告／素材授權狀態">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <LicensePanel
            title="廣告授權"
            status={creator.ad_license_status}
            duration={creator.ad_license_duration}
            note={creator.ad_license_note}
          />
          <LicensePanel
            title="素材授權"
            status={creator.asset_license_status}
            duration={creator.asset_license_duration}
            note={creator.asset_license_note}
          />
        </div>
      </Section>

      <Section title="溝通紀錄">
        <NotesTimeline
          table="creator_notes"
          foreignKey="creator_id"
          recordId={creator.id}
          notes={creator.creator_notes || []}
          onNotesChange={(notes) => setCreator({ ...creator, creator_notes: notes })}
        />
      </Section>

      {assets.length > 0 ? (
        <div className="flex items-center justify-between rounded-xl border border-accent/30 bg-accent/5 p-4">
          <p className="text-sm text-foreground">
            此創作者已有 {assets.length} 筆廣告素材項目。
          </p>
          <button
            type="button"
            onClick={() => {
              setExpandAssets(true);
              setFormOpen(true);
            }}
            className="shrink-0 rounded-lg border border-accent px-3 py-1.5 text-sm font-medium text-accent hover:bg-accent/10"
          >
            查看廣告素材
          </button>
        </div>
      ) : null}

      {formOpen ? (
        <CreatorForm
          key={`${creator.id}-${expandAssets ? "assets" : "edit"}`}
          creator={creator}
          initialExpandAssets={expandAssets}
          onClose={() => setFormOpen(false)}
          onSaved={(saved) => {
            setCreator((prev) => ({ ...prev, ...saved }));
            load();
          }}
        />
      ) : null}

      {sopOverviewOpen ? <SopOverview onClose={() => setSopOverviewOpen(false)} /> : null}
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

function LicensePanel({ title, status, duration, note }) {
  const ok = status === "可授權";
  return (
    <div className="rounded-lg border border-border bg-background p-3">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-foreground">{title}</p>
        <span
          className={`rounded-full px-2 py-0.5 text-xs ${
            ok ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-600"
          }`}
        >
          {status}
        </span>
      </div>
      <p className="mt-2 text-xs text-muted">期限：{duration || "—"}</p>
      <p className="mt-1 text-xs text-muted">備註：{note || "—"}</p>
    </div>
  );
}
