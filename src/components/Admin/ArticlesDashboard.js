"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  Calendar,
  Eye,
  ExternalLink,
  FileText,
  MousePointerClick,
  Pencil,
  Plus,
  Search,
  Tag,
  Trash2,
  User,
  X,
} from "lucide-react";
import ConfirmationModal from "../ConfirmationModal/ConfirmationModal";
import { useAdminFetch } from "@/hooks/useAdminFetch";
import { Card, ErrorNotice, StatCard, cx, formatNumber } from "./ui";
import { foldText } from "@/lib/tags";

const SORTS = [
  { key: "new", label: "Newest" },
  { key: "old", label: "Oldest" },
  { key: "read", label: "Most read" },
];

const formatDate = (value) =>
  new Date(value).toLocaleDateString("el-GR", { year: "numeric", month: "short", day: "numeric" });

const plainText = (html) =>
  new DOMParser().parseFromString(html || "", "text/html").body.textContent?.replace(/\s+/g, " ").trim() || "";

function Metric({ icon: Icon, value, label }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-300" title={`${label} (last 30 days)`}>
      <Icon className="h-3.5 w-3.5 text-[#1A9EDB]" />
      <span className="tabular-nums font-semibold">{formatNumber(value)}</span>
      <span className="hidden sm:inline text-slate-400">{label}</span>
    </span>
  );
}

function RowSkeleton() {
  return (
    <div className="bg-white dark:bg-[#111C2E] border border-slate-200 dark:border-white/10 rounded-xl p-4 flex gap-4 animate-pulse">
      <div className="w-28 h-20 rounded-lg bg-slate-100 dark:bg-white/10" />
      <div className="flex-1 space-y-3 py-1">
        <div className="h-4 w-2/3 rounded bg-slate-100 dark:bg-white/10" />
        <div className="h-3 w-1/3 rounded bg-slate-100 dark:bg-white/10" />
        <div className="h-3 w-full rounded bg-slate-100 dark:bg-white/10" />
      </div>
    </div>
  );
}

function ArticleCard({ article, stats, onDelete }) {
  return (
    <article className="group bg-white dark:bg-[#111C2E] border border-slate-200 dark:border-white/10 rounded-xl overflow-hidden hover:border-[#1A9EDB]/60 hover:shadow-md transition-all">
      <div className="flex flex-col sm:flex-row">
        <Link
          href={`/admin/articles/${article.id}`}
          className="relative sm:w-44 h-36 sm:h-auto flex-shrink-0 bg-slate-100 dark:bg-white/5 overflow-hidden"
          tabIndex={-1}
          aria-hidden="true"
        >
          {article.thumbnail ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={article.thumbnail} alt="" className="absolute inset-0 w-full h-full object-cover" />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center bg-[#0F1B2D]">
              <div className="relative w-14 h-14">
                <div className="absolute top-0 right-0 w-8 h-8 bg-[#37C1DE]" />
                <div className="absolute bottom-0 left-0 w-8 h-8 bg-[#0F8CA3] mix-blend-multiply" />
              </div>
            </div>
          )}
        </Link>

        <div className="flex-1 min-w-0 p-4 sm:p-5">
          <div className="flex items-start gap-3">
            <div className="min-w-0 flex-1">
              <h3 className="font-bold text-slate-800 dark:text-white text-base leading-snug line-clamp-2">
                <Link href={`/admin/articles/${article.id}`} className="hover:text-[#1A9EDB] transition-colors">
                  {article.title}
                </Link>
              </h3>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1.5 text-xs text-slate-400">
                <span className="inline-flex items-center gap-1.5"><User className="h-3 w-3" />{article.author}</span>
                <span className="inline-flex items-center gap-1.5"><Calendar className="h-3 w-3" />{formatDate(article.publishedDate)}</span>
              </div>
            </div>

            <div className="flex items-center gap-1 flex-shrink-0">
              <Link
                href={`/admin/articles/${article.id}`}
                title="Edit"
                aria-label={`Edit ${article.title}`}
                className="p-2 rounded-lg text-slate-400 hover:bg-[#E8F4FC] dark:hover:bg-[#1A9EDB]/15 hover:text-[#1A9EDB] transition-colors"
              >
                <Pencil className="h-4 w-4" />
              </Link>
              <a
                href={`/articles/${article.id}`}
                target="_blank"
                rel="noreferrer"
                title="View on the website"
                aria-label={`View ${article.title} on the website`}
                className="p-2 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10 hover:text-slate-700 dark:hover:text-white transition-colors"
              >
                <ExternalLink className="h-4 w-4" />
              </a>
              <button
                onClick={() => onDelete(article)}
                title="Delete"
                aria-label={`Delete ${article.title}`}
                className="p-2 rounded-lg text-slate-400 hover:bg-red-50 dark:hover:bg-red-500/10 hover:text-red-500 transition-colors"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>

          {article.excerpt && (
            <p className="mt-3 text-sm text-slate-500 dark:text-slate-300 line-clamp-2">{article.excerpt}</p>
          )}

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
            {article.tags.length > 0 && (
              <ul className="flex flex-wrap gap-1.5">
                {article.tags.map((tag) => (
                  <li
                    key={tag}
                    className="px-2 py-0.5 rounded-md bg-[#E8F4FC] dark:bg-[#1A9EDB]/20 text-[#126E9C] dark:text-[#7CCBF2] text-[11px] font-semibold"
                  >
                    {tag}
                  </li>
                ))}
              </ul>
            )}
            {stats && (
              <div className="flex items-center gap-4 sm:ml-auto">
                <Metric icon={MousePointerClick} value={stats.clicks} label="clicks" />
                <Metric icon={Eye} value={stats.views} label="views" />
                <Metric icon={BookOpen} value={stats.reads} label="reads" />
              </div>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

export default function ArticlesDashboard() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [query, setQuery] = useState("");
  const [tag, setTag] = useState("");
  const [sort, setSort] = useState("new");
  const [toDelete, setToDelete] = useState(null);
  const [toast, setToast] = useState(null);

  const blogStats = useAdminFetch("/api/admin/analytics/blog?days=30");
  const statsById = useMemo(() => {
    const map = new Map();
    for (const row of blogStats.data?.articles || []) map.set(String(row.id), row);
    return map;
  }, [blogStats.data]);
  const hasStats = statsById.size > 0;

  const flash = (type, text) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4500);
  };

  const load = async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const response = await fetch("/api/articles", { cache: "no-store" });
      if (!response.ok) throw new Error("Failed to load articles");
      const list = await response.json();
      // Plain-text excerpts are worked out once here, not on every render.
      setArticles(
        list.map((a) => ({
          ...a,
          tags: a.tags || [],
          excerpt: a.previewText || plainText(a.content).slice(0, 160),
          searchText: foldText([a.title, a.author, a.previewText, plainText(a.content), (a.tags || []).join(" ")].join(" ")),
        }))
      );
    } catch (error) {
      setLoadError(error.message || "Failed to load articles");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const tagCounts = useMemo(() => {
    const counts = new Map();
    for (const a of articles) for (const t of a.tags) counts.set(t, (counts.get(t) || 0) + 1);
    return [...counts.entries()].sort((x, y) => y[1] - x[1]);
  }, [articles]);

  const visible = useMemo(() => {
    const words = foldText(query).split(/\s+/).filter(Boolean);
    const tagKey = foldText(tag);
    const list = articles.filter(
      (a) =>
        (!tagKey || a.tags.some((t) => foldText(t) === tagKey)) && words.every((w) => a.searchText.includes(w))
    );
    const reads = (a) => statsById.get(String(a.id))?.reads || 0;
    return [...list].sort((a, b) =>
      sort === "old"
        ? new Date(a.publishedDate) - new Date(b.publishedDate)
        : sort === "read"
        ? reads(b) - reads(a)
        : new Date(b.publishedDate) - new Date(a.publishedDate)
    );
  }, [articles, query, tag, sort, statsById]);

  const confirmDelete = async () => {
    const article = toDelete;
    setToDelete(null);
    if (!article) return;
    try {
      const response = await fetch(`/api/articles?id=${encodeURIComponent(article.id)}`, { method: "DELETE" });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "Failed to delete article");
      setArticles((list) => list.filter((a) => a.id !== article.id));
      try {
        localStorage.removeItem(`4impact-article-draft:${article.id}`);
      } catch {}
      flash("ok", "Article removed.");
    } catch (error) {
      flash("error", error.message);
    }
  };

  const now = new Date();
  const thisMonth = articles.filter((a) => {
    const d = new Date(a.publishedDate);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  }).length;
  const reads30 = [...statsById.values()].reduce((sum, row) => sum + (row.reads || 0), 0);
  const filtering = Boolean(query.trim() || tag);

  return (
    <div className="max-w-5xl mx-auto">
      {toast && (
        <div
          role="status"
          className={cx(
            "fixed top-5 right-5 z-[9999] px-5 py-3 rounded-xl shadow-xl text-sm font-medium border",
            toast.type === "ok" ? "bg-emerald-50 text-emerald-800 border-emerald-200" : "bg-red-50 text-red-800 border-red-200"
          )}
        >
          {toast.text}
        </div>
      )}

      {/* header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-800 dark:text-white">Your articles</h2>
          <p className="text-sm text-slate-400">Write, tag and track everything published on the blog.</p>
        </div>
        <Link
          href="/admin/articles/new"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#1A9EDB] text-white text-sm font-semibold hover:bg-[#1589c4] transition-colors shadow-sm"
        >
          <Plus className="h-4 w-4" />
          New article
        </Link>
      </div>

      {/* stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="Articles" value={loading ? "–" : articles.length} icon={FileText} hint="All time" />
        <StatCard label="This month" value={loading ? "–" : thisMonth} icon={Calendar} hint="Published" />
        <StatCard label="Tags" value={loading ? "–" : tagCounts.length} icon={Tag} hint="In use" />
        <StatCard label="Reads" value={hasStats ? formatNumber(reads30) : "–"} icon={BookOpen} hint="Last 30 days" />
      </div>

      {/* filters */}
      {!loading && articles.length > 0 && (
        <div className="space-y-3 mb-5">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[14rem] max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search title, text, author or tag…"
                aria-label="Search articles"
                className="w-full pl-9 pr-9 py-2.5 text-sm bg-white dark:bg-[#111C2E] border border-slate-200 dark:border-white/10 rounded-lg placeholder-slate-400 text-slate-700 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#1A9EDB]/30 focus:border-[#1A9EDB]"
              />
              {query && (
                <button onClick={() => setQuery("")} aria-label="Clear search" className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700">
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="inline-flex rounded-lg border border-slate-200 dark:border-white/10 p-0.5 bg-white dark:bg-[#111C2E]">
              {SORTS.filter((s) => s.key !== "read" || hasStats).map((s) => (
                <button
                  key={s.key}
                  onClick={() => setSort(s.key)}
                  aria-pressed={sort === s.key}
                  className={cx(
                    "px-3 py-1.5 text-xs font-semibold rounded-md transition-colors",
                    sort === s.key ? "bg-[#1A9EDB] text-white" : "text-slate-500 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5"
                  )}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {tagCounts.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by tag">
              {tagCounts.map(([name, count]) => {
                const on = foldText(name) === foldText(tag);
                return (
                  <button
                    key={name}
                    onClick={() => setTag(on ? "" : name)}
                    aria-pressed={on}
                    className={cx(
                      "px-2.5 py-1 rounded-md text-xs font-semibold border transition-colors",
                      on
                        ? "bg-[#1A9EDB] border-[#1A9EDB] text-white"
                        : "bg-white dark:bg-[#111C2E] border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-300 hover:border-[#1A9EDB] hover:text-[#1A9EDB]"
                    )}
                  >
                    {name} <span className="opacity-60">{count}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* list */}
      {loadError ? (
        <ErrorNotice message={loadError} onRetry={load} />
      ) : loading ? (
        <div className="space-y-3">
          <RowSkeleton />
          <RowSkeleton />
          <RowSkeleton />
        </div>
      ) : articles.length === 0 ? (
        <Card className="flex flex-col items-center py-20 text-center">
          <div className="w-16 h-16 rounded-2xl bg-[#E8F4FC] dark:bg-[#1A9EDB]/15 flex items-center justify-center mb-4">
            <FileText className="h-7 w-7 text-[#1A9EDB]" />
          </div>
          <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-100 mb-1">No articles yet</h3>
          <p className="text-sm text-slate-400 mb-6 max-w-xs">Start building your content library with your first article.</p>
          <Link href="/admin/articles/new" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1A9EDB] text-white text-sm font-semibold hover:bg-[#1589c4]">
            <Plus className="h-4 w-4" /> Write the first article
          </Link>
        </Card>
      ) : visible.length === 0 ? (
        <Card className="flex flex-col items-center py-16 text-center">
          <Search className="h-8 w-8 text-slate-300 mb-3" />
          <p className="text-sm text-slate-500 dark:text-slate-300">No articles match your filters.</p>
          <button
            onClick={() => {
              setQuery("");
              setTag("");
            }}
            className="mt-3 text-xs text-[#1A9EDB] hover:underline"
          >
            Clear filters
          </button>
        </Card>
      ) : (
        <div className="space-y-3">
          {filtering && (
            <p className="text-xs text-slate-400">
              {visible.length} of {articles.length} articles
            </p>
          )}
          {visible.map((article) => (
            <ArticleCard key={article.id} article={article} stats={statsById.get(String(article.id))} onDelete={setToDelete} />
          ))}
        </div>
      )}

      {toDelete && (
        <ConfirmationModal
          title="Delete article?"
          message={`“${toDelete.title}” will be removed permanently. This cannot be undone.`}
          onConfirm={confirmDelete}
          onCancel={() => setToDelete(null)}
        />
      )}
    </div>
  );
}
