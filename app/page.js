"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabaseClient";
import { getMonthRange } from "@/lib/date";
import { STAGES, STAGE_STYLES } from "@/lib/creatorConstants";

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load() {
    try {
      const { start, end } = getMonthRange();

      const [creatorsRes, assetsRes, partnersRes, brandContentCountRes] = await Promise.all([
        supabase.from("creators").select("id, name, stage, next_action"),
        supabase.from("creator_assets").select("id, status, asset_insights ( id )"),
        supabase.from("biz_partners").select("id, name, next_action"),
        supabase
          .from("brand_content")
          .select("id", { count: "exact", head: true })
          .gte("scheduled_date", start)
          .lt("scheduled_date", end),
      ]);

      const firstError =
        creatorsRes.error || assetsRes.error || partnersRes.error || brandContentCountRes.error;
      if (firstError) throw firstError;

      const creators = creatorsRes.data || [];
      const assets = assetsRes.data || [];
      const partners = partnersRes.data || [];

      const stageCounts = STAGES.map((stage) => ({
        stage,
        count: creators.filter((c) => c.stage === stage).length,
      }));

      const unfilledInsights = assets.filter(
        (a) => (a.asset_insights || []).length === 0
      ).length;
      const pendingAssets = assets.filter((a) => a.status === "待投放").length;

      const creatorTodos = creators
        .filter((c) => c.next_action && c.next_action.trim())
        .map((c) => ({
          key: `creator-${c.id}`,
          name: c.name,
          next_action: c.next_action,
          href: `/creators/${c.id}`,
        }));
      const partnerTodos = partners
        .filter((p) => p.next_action && p.next_action.trim())
        .map((p) => ({
          key: `partner-${p.id}`,
          name: p.name,
          next_action: p.next_action,
          href: `/biz-partners/${p.id}`,
        }));

      setStats({
        creatorCount: creators.length,
        assetCount: assets.length,
        partnerCount: partners.length,
        brandContentThisMonth: brandContentCountRes.count || 0,
        stageCounts,
        unfilledInsights,
        pendingAssets,
        todos: [...creatorTodos, ...partnerTodos],
      });
      setError("");
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">儀表板</h1>
        <p className="mt-1 text-sm text-muted">各模組關鍵數據總覽。</p>
      </div>

      {error ? (
        <p className="rounded-md bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>
      ) : null}

      {loading ? (
        <p className="text-sm text-muted">載入中…</p>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <StatCard label="創作者總數" value={stats.creatorCount} href="/creators" />
            <StatCard label="素材總數" value={stats.assetCount} href="/creator-assets" />
            <StatCard label="異業合作對象數" value={stats.partnerCount} href="/biz-partners" />
            <StatCard
              label="本月排定發布內容"
              value={stats.brandContentThisMonth}
              href="/brand-content"
            />
          </div>

          <div className="rounded-xl border border-border bg-card p-6">
            <h2 className="mb-4 text-sm font-semibold text-foreground">創作者合作階段分佈</h2>
            <div className="flex flex-wrap gap-2">
              {stats.stageCounts.map(({ stage, count }) => (
                <span
                  key={stage}
                  className={`rounded-full px-3 py-1.5 text-sm font-medium ${
                    STAGE_STYLES[stage] || "bg-gray-100 text-gray-700"
                  }`}
                >
                  {stage}　{count}
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-border bg-card p-6">
            <h2 className="mb-4 text-sm font-semibold text-foreground">待處理提醒</h2>
            <div className="mb-4 flex flex-wrap gap-3">
              <Link
                href="/insights"
                className="rounded-lg border border-border bg-background px-4 py-2 text-sm text-foreground hover:border-accent hover:text-accent"
              >
                未填寫洞察報告的素材
                <span className="font-semibold text-accent">{stats.unfilledInsights}</span>
              </Link>
              <Link
                href="/creator-assets"
                className="rounded-lg border border-border bg-background px-4 py-2 text-sm text-foreground hover:border-accent hover:text-accent"
              >
                待投放的素材
                <span className="font-semibold text-accent">{stats.pendingAssets}</span>
              </Link>
            </div>

            {stats.todos.length === 0 ? (
              <p className="rounded-lg border border-dashed border-border p-4 text-center text-sm text-muted">
                目前沒有待辦事項
              </p>
            ) : (
              <ul className="space-y-2">
                {stats.todos.map((todo) => (
                  <li key={todo.key}>
                    <Link
                      href={todo.href}
                      className="flex items-start justify-between gap-3 rounded-lg border border-border bg-background p-3 hover:border-accent"
                    >
                      <span className="shrink-0 text-sm font-medium text-foreground">
                        {todo.name}
                      </span>
                      <span className="max-w-[60%] truncate text-right text-sm text-muted">
                        {todo.next_action}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}
    </div>
  );
}

function StatCard({ label, value, href }) {
  return (
    <Link
      href={href}
      className="rounded-xl border border-border bg-card p-5 transition-colors hover:border-accent"
    >
      <p className="text-xs font-medium text-muted">{label}</p>
      <p className="mt-2 text-3xl font-semibold text-foreground">{value}</p>
    </Link>
  );
}
