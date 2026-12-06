"use client";

import { useState } from "react";
import Link from "next/link";
import { Activity, ArrowRight, Clock, Eye, Users } from "lucide-react";
import { useAdminFetch } from "@/hooks/useAdminFetch";
import {
  BarRow,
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
  shortDay,
  truncate,
} from "./ui";
import { AreaTrendChart, BarTrendChart, DonutChart, SparkBars } from "./charts";
import GaSetupCard from "./GaSetupCard";

const capitalize = (text) => (text ? text.charAt(0).toUpperCase() + text.slice(1) : "(not set)");

function ActiveUsersCard({ enabled }) {
  const live = useAdminFetch("/api/admin/analytics/ga/realtime", { enabled, refreshMs: 30000 });
  const labels = Array.from({ length: 30 }, (_, i) => (i === 29 ? "now" : `${29 - i} min ago`));

  return (
    <Card className="overflow-hidden">
      <CardHeader title="Active users right now" subtitle="Last 30 minutes · refreshes every 30s" />
      <div className="p-5">
        {live.loading && !live.data ? (
          <ChartSkeleton height={140} />
        ) : live.error ? (
          <p className="text-sm text-slate-400">{live.error}</p>
        ) : (
          <>
            <p className="flex items-baseline gap-2">
              <span className="text-3xl font-bold text-slate-800 dark:text-white tabular-nums">
                {formatNumber(live.data?.activeUsers ?? 0)}
              </span>
              <span className="text-sm font-medium text-slate-400">users</span>
            </p>
            <div className="mt-4">
              <SparkBars data={live.data?.minutes ?? []} labels={labels} />
            </div>
          </>
        )}
      </div>
    </Card>
  );
}

function BlogSnapshot({ blog, days, className }) {
  if (blog.loading) return null;
  if (blog.error || !blog.data) return null;

  const top = blog.data.articles.filter((a) => a.views > 0 || a.clicks > 0).slice(0, 5);

  return (
    <Card className={cx("overflow-hidden", className)}>
      <CardHeader
        title="Top blog articles"
        subtitle={`Last ${days} days · from your own blog tracking`}
        action={
          <Link
            href="/admin/blog-analytics"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#1A9EDB] hover:underline flex-shrink-0"
          >
            Full report <ArrowRight className="h-3 w-3" />
          </Link>
        }
      />
      {top.length === 0 ? (
        <EmptyNote>No article activity recorded yet. Numbers appear as visitors browse the blog.</EmptyNote>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 dark:bg-white/5 text-xs text-slate-400">
              <tr>
                <th className="px-5 py-2.5 text-left font-medium">Article</th>
                <th className="px-3 py-2.5 text-right font-medium">Clicks</th>
                <th className="px-3 py-2.5 text-right font-medium">Views</th>
                <th className="px-5 py-2.5 text-right font-medium">Reads</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-white/5">
              {top.map((article) => (
                <tr key={article.id} className="hover:bg-slate-50 dark:hover:bg-white/5 transition-colors">
                  <td className="px-5 py-3 text-slate-700 dark:text-slate-100 font-medium">
                    {truncate(article.title, 60)}
                  </td>
                  <td className="px-3 py-3 text-right tabular-nums text-slate-500 dark:text-slate-300">
                    {formatNumber(article.clicks)}
                  </td>
                  <td className="px-3 py-3 text-right tabular-nums text-slate-500 dark:text-slate-300">
                    {formatNumber(article.views)}
                  </td>
                  <td className="px-5 py-3 text-right tabular-nums text-slate-500 dark:text-slate-300">
                    {formatNumber(article.reads)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}

export default function Dashboard() {
  const [days, setDays] = useState(30);
  const ga = useAdminFetch(`/api/admin/analytics/ga?days=${days}`);
  const blog = useAdminFetch(`/api/admin/analytics/blog?days=${days}`);

  const gaConfigured = ga.data?.configured === true;
  const data = gaConfigured ? ga.data : null;

  const categories = data ? data.daily.map((d) => shortDay(d.day)) : [];
  const channelMax = data ? Math.max(0, ...data.channels.map((c) => c.sessions)) : 0;
  const countryMax = data ? Math.max(0, ...data.countries.map((c) => c.users)) : 0;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-500 dark:text-slate-300">
          {gaConfigured ? "Compared with the previous period of the same length." : " "}
        </p>
        <RangeTabs value={days} onChange={setDays} />
      </div>

      {/* ── Google Analytics ── */}
      {ga.loading ? (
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
      ) : ga.error || ga.data?.error ? (
        <ErrorNotice message={ga.error || ga.data.error} onRetry={() => ga.reload()} />
      ) : !gaConfigured ? (
        <GaSetupCard missing={ga.data?.missing} />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <StatCard
              label="Users"
              value={formatNumber(data.totals.users)}
              icon={Users}
              change={delta(data.totals.users, data.totals.previous.users)}
            />
            <StatCard
              label="Sessions"
              value={formatNumber(data.totals.sessions)}
              icon={Activity}
              change={delta(data.totals.sessions, data.totals.previous.sessions)}
            />
            <StatCard
              label="Page views"
              value={formatNumber(data.totals.pageViews)}
              icon={Eye}
              change={delta(data.totals.pageViews, data.totals.previous.pageViews)}
            />
            <StatCard
              label="Avg. session"
              value={formatDuration(data.totals.avgSessionSeconds)}
              icon={Clock}
              change={delta(data.totals.avgSessionSeconds, data.totals.previous.avgSessionSeconds)}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <Card className="lg:col-span-2 overflow-hidden">
              <CardHeader title="Users & sessions" subtitle="Per day" />
              <div className="p-4">
                <BarTrendChart
                  categories={categories}
                  series={[
                    { name: "Users", data: data.daily.map((d) => d.users) },
                    { name: "Sessions", data: data.daily.map((d) => d.sessions) },
                  ]}
                />
              </div>
            </Card>
            <Card className="overflow-hidden">
              <CardHeader title="Devices" subtitle="Users by device category" />
              <div className="p-4">
                {data.devices.length === 0 ? (
                  <EmptyNote>No data for this period.</EmptyNote>
                ) : (
                  <DonutChart
                    labels={data.devices.map((d) => capitalize(d.name))}
                    series={data.devices.map((d) => d.users)}
                    totalLabel="Users"
                  />
                )}
              </div>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <ActiveUsersCard enabled={gaConfigured} />
            <Card className="lg:col-span-2 overflow-hidden">
              <CardHeader title="Page views" subtitle="Per day" />
              <div className="p-4">
                <AreaTrendChart
                  categories={categories}
                  colors={["#8B5CF6"]}
                  height={240}
                  series={[{ name: "Page views", data: data.daily.map((d) => d.pageViews) }]}
                />
              </div>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <Card className="lg:col-span-2 overflow-hidden">
              <CardHeader title="Top pages" subtitle="By page views" />
              {data.topPages.length === 0 ? (
                <EmptyNote>No data for this period.</EmptyNote>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full text-sm">
                    <thead className="bg-slate-50 dark:bg-white/5 text-xs text-slate-400">
                      <tr>
                        <th className="px-5 py-2.5 text-left font-medium">Page</th>
                        <th className="px-3 py-2.5 text-right font-medium">Views</th>
                        <th className="px-5 py-2.5 text-right font-medium">Users</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                      {data.topPages.map((page) => (
                        <tr key={page.path} className="hover:bg-slate-50 dark:hover:bg-white/5 transition-colors">
                          <td className="px-5 py-3 font-mono text-[13px] text-slate-700 dark:text-slate-100">
                            {truncate(page.path, 64)}
                          </td>
                          <td className="px-3 py-3 text-right tabular-nums text-slate-500 dark:text-slate-300">
                            {formatNumber(page.pageViews)}
                          </td>
                          <td className="px-5 py-3 text-right tabular-nums text-slate-500 dark:text-slate-300">
                            {formatNumber(page.users)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>

            <div className="space-y-4">
              <Card className="overflow-hidden">
                <CardHeader title="Traffic sources" subtitle="Sessions by channel" />
                {data.channels.length === 0 ? (
                  <EmptyNote>No data for this period.</EmptyNote>
                ) : (
                  <ul className="py-2">
                    {data.channels.map((channel) => (
                      <BarRow key={channel.name} label={channel.name} value={channel.sessions} max={channelMax} />
                    ))}
                  </ul>
                )}
              </Card>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <Card className="overflow-hidden">
              <CardHeader title="Countries" subtitle="Users" />
              {data.countries.length === 0 ? (
                <EmptyNote>No data for this period.</EmptyNote>
              ) : (
                <ul className="py-2">
                  {data.countries.map((country) => (
                    <BarRow
                      key={country.name}
                      label={country.name}
                      value={country.users}
                      max={countryMax}
                      color="#8B5CF6"
                    />
                  ))}
                </ul>
              )}
            </Card>
            <BlogSnapshot blog={blog} days={days} className="lg:col-span-2" />
          </div>
        </>
      )}

      {/* ── Blog (first-party tracking), shown on its own while GA isn't available ── */}
      {!data && <BlogSnapshot blog={blog} days={days} />}
    </div>
  );
}
