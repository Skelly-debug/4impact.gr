"use client";

import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, BookOpen, Clock, Eye, Info, MousePointerClick } from "lucide-react";
import { useAdminFetch } from "@/hooks/useAdminFetch";
import { READ_MIN_SECONDS, READ_SCROLL_THRESHOLD } from "@/lib/track";
import {
  Card,
  CardHeader,
  ChartSkeleton,
  EmptyNote,
  ErrorNotice,
  RangeTabs,
  StatCard,
  StatSkeleton,
  cx,
  delta,
  formatDuration,
  formatNumber,
  formatPercent,
  shortDay,
  truncate,
} from "./ui";
import { AreaTrendChart, DonutChart, HBarChart } from "./charts";
import { CHART_COLORS } from "./AdminTheme";

const METRICS = [
  { key: "clicks", label: "Clicks", color: CHART_COLORS[0] },
  { key: "views", label: "Views", color: CHART_COLORS[1] },
  { key: "reads", label: "Reads", color: CHART_COLORS[3] },
];

const COLUMNS = [
  { key: "title", label: "Article", align: "left" },
  { key: "clicks", label: "Clicks", align: "right" },
  { key: "views", label: "Views", align: "right" },
  { key: "reads", label: "Reads", align: "right" },
  { key: "readRate", label: "Read rate", align: "right" },
  { key: "avgReadSeconds", label: "Avg. read time", align: "right" },
];

function Segmented({ value, onChange, options }) {
  return (
    <div className="inline-flex rounded-lg border border-slate-200 dark:border-white/10 p-0.5">
      {options.map((option) => (
        <button
          key={option.key}
          onClick={() => onChange(option.key)}
          aria-pressed={value === option.key}
          className={cx(
            "px-2.5 py-1 text-xs font-semibold rounded-md transition-colors",
            value === option.key
              ? "bg-[#1A9EDB] text-white"
              : "text-slate-500 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5"
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export default function BlogAnalytics() {
  const [days, setDays] = useState(30);
  const [metric, setMetric] = useState("views");
  const [sort, setSort] = useState({ key: "views", dir: "desc" });
  const stats = useAdminFetch(`/api/admin/analytics/blog?days=${days}`);
  const data = stats.data;

  const selected = METRICS.find((m) => m.key === metric);

  const ranked = useMemo(() => {
    if (!data) return [];
    return data.articles
      .filter((a) => a[metric] > 0)
      .sort((a, b) => b[metric] - a[metric])
      .slice(0, 8);
  }, [data, metric]);

  const readShare = useMemo(() => {
    if (!data) return { labels: [], series: [] };
    const withReads = data.articles.filter((a) => a.reads > 0).sort((a, b) => b.reads - a.reads);
    const top = withReads.slice(0, 5);
    const otherTotal = withReads.slice(5).reduce((sum, a) => sum + a.reads, 0);
    return {
      labels: [...top.map((a) => truncate(a.title, 28)), ...(otherTotal ? ["Other"] : [])],
      series: [...top.map((a) => a.reads), ...(otherTotal ? [otherTotal] : [])],
    };
  }, [data]);

  const rows = useMemo(() => {
    if (!data) return [];
    const factor = sort.dir === "asc" ? 1 : -1;
    return [...data.articles].sort((a, b) => {
      const av = a[sort.key];
      const bv = b[sort.key];
      // Missing values (no views yet) always sort last.
      if (av === null || av === undefined) return 1;
      if (bv === null || bv === undefined) return -1;
      if (typeof av === "string") return av.localeCompare(bv) * factor;
      return (av - bv) * factor;
    });
  }, [data, sort]);

  const toggleSort = (key) =>
    setSort((current) =>
      current.key === key
        ? { key, dir: current.dir === "desc" ? "asc" : "desc" }
        : { key, dir: key === "title" ? "asc" : "desc" }
    );

  const totals = data?.totals;
  const readRate = totals && totals.views > 0 ? Math.min(1, totals.reads / totals.views) : null;
  const hasActivity = totals && (totals.clicks > 0 || totals.views > 0 || totals.reads > 0);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <p className="flex items-start gap-2 text-xs text-slate-500 dark:text-slate-300 max-w-2xl">
          <Info className="h-3.5 w-3.5 mt-0.5 flex-shrink-0 text-slate-400" />
          <span>
            <strong>Click</strong> = opened from the blog list. <strong>View</strong> = article page opened.{" "}
            <strong>Read</strong> = scrolled through {Math.round(READ_SCROLL_THRESHOLD * 100)}% of it and
            stayed at least {READ_MIN_SECONDS}s. Your own visits while signed in are not counted.
          </span>
        </p>
        <RangeTabs value={days} onChange={setDays} />
      </div>

      {stats.loading ? (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {[0, 1, 2, 3].map((i) => (
              <StatSkeleton key={i} />
            ))}
          </div>
          <Card>
            <ChartSkeleton />
          </Card>
        </>
      ) : stats.error ? (
        <ErrorNotice message={stats.error} onRetry={() => stats.reload()} />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <StatCard
              label="Article clicks"
              value={formatNumber(totals.clicks)}
              icon={MousePointerClick}
              change={delta(totals.clicks, totals.previous.clicks)}
              hint="From the blog list"
            />
            <StatCard
              label="Article views"
              value={formatNumber(totals.views)}
              icon={Eye}
              change={delta(totals.views, totals.previous.views)}
              hint="Article pages opened"
            />
            <StatCard
              label="Reads"
              value={formatNumber(totals.reads)}
              icon={BookOpen}
              change={delta(totals.reads, totals.previous.reads)}
              hint={readRate === null ? "No views yet" : `${formatPercent(readRate)} of views`}
            />
            <StatCard
              label="Avg. read time"
              value={formatDuration(totals.avgReadSeconds)}
              icon={Clock}
              change={delta(totals.avgReadSeconds, totals.previous.avgReadSeconds)}
              hint="Among readers"
            />
          </div>

          {!hasActivity && (
            <div className="rounded-xl border border-dashed border-slate-300 dark:border-white/15 px-5 py-4 text-sm text-slate-500 dark:text-slate-300">
              No article activity has been recorded for this period yet. Tracking starts the moment this
              version is live, so numbers fill in as visitors browse the blog.
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <Card className="lg:col-span-2 overflow-hidden">
              <CardHeader title="Activity over time" subtitle="Per day" />
              <div className="p-4">
                <AreaTrendChart
                  categories={data.daily.map((d) => shortDay(d.day))}
                  colors={METRICS.map((m) => m.color)}
                  series={METRICS.map((m) => ({ name: m.label, data: data.daily.map((d) => d[m.key]) }))}
                />
              </div>
            </Card>
            <Card className="overflow-hidden">
              <CardHeader title="Share of reads" subtitle="Which articles get read" />
              <div className="p-4">
                {readShare.series.length === 0 ? (
                  <EmptyNote>No reads recorded yet.</EmptyNote>
                ) : (
                  <DonutChart labels={readShare.labels} series={readShare.series} totalLabel="Reads" />
                )}
              </div>
            </Card>
          </div>

          <Card className="overflow-hidden">
            <CardHeader
              title="Top articles"
              subtitle={`Most ${selected.label.toLowerCase()} in the last ${days} days`}
              action={<Segmented value={metric} onChange={setMetric} options={METRICS} />}
            />
            <div className="p-4">
              {ranked.length === 0 ? (
                <EmptyNote>Nothing to rank yet.</EmptyNote>
              ) : (
                <HBarChart
                  key={metric}
                  categories={ranked.map((a) => truncate(a.title, 42))}
                  data={ranked.map((a) => a[metric])}
                  name={selected.label}
                  color={selected.color}
                />
              )}
            </div>
          </Card>

          <Card className="overflow-hidden">
            <CardHeader title="All articles" subtitle="Click a column to sort" />
            {rows.length === 0 ? (
              <EmptyNote>No articles published yet.</EmptyNote>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead className="bg-slate-50 dark:bg-white/5 text-xs text-slate-400">
                    <tr>
                      <th className="px-5 py-2.5 w-10 text-left font-medium">#</th>
                      {COLUMNS.map((column) => (
                        <th
                          key={column.key}
                          className={cx(
                            "px-3 py-2.5 font-medium whitespace-nowrap",
                            column.align === "right" ? "text-right" : "text-left"
                          )}
                          aria-sort={
                            sort.key === column.key ? (sort.dir === "asc" ? "ascending" : "descending") : "none"
                          }
                        >
                          <button
                            onClick={() => toggleSort(column.key)}
                            className={cx(
                              "inline-flex items-center gap-1 hover:text-slate-700 dark:hover:text-white transition-colors",
                              sort.key === column.key && "text-slate-700 dark:text-white"
                            )}
                          >
                            {column.label}
                            {sort.key === column.key &&
                              (sort.dir === "asc" ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />)}
                          </button>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                    {rows.map((article, index) => (
                      <tr key={article.id} className="hover:bg-slate-50 dark:hover:bg-white/5 transition-colors">
                        <td className="px-5 py-3 text-slate-400 tabular-nums">{index + 1}</td>
                        <td className="px-3 py-3 font-medium text-slate-700 dark:text-slate-100 min-w-[240px] max-w-[420px]">
                          <a
                            href={`/articles/${article.id}`}
                            target="_blank"
                            rel="noreferrer"
                            className="hover:text-[#1A9EDB] transition-colors"
                          >
                            {truncate(article.title, 70)}
                          </a>
                        </td>
                        <td className="px-3 py-3 text-right tabular-nums text-slate-500 dark:text-slate-300">
                          {formatNumber(article.clicks)}
                        </td>
                        <td className="px-3 py-3 text-right tabular-nums text-slate-500 dark:text-slate-300">
                          {formatNumber(article.views)}
                        </td>
                        <td className="px-3 py-3 text-right tabular-nums text-slate-500 dark:text-slate-300">
                          {formatNumber(article.reads)}
                        </td>
                        <td className="px-3 py-3 text-right tabular-nums text-slate-500 dark:text-slate-300">
                          {formatPercent(article.readRate)}
                        </td>
                        <td className="px-5 py-3 text-right tabular-nums text-slate-500 dark:text-slate-300">
                          {formatDuration(article.avgReadSeconds)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </>
      )}
    </div>
  );
}
