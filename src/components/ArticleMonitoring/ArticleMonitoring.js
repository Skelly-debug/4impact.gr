"use client";

import React, { useMemo, useState, useEffect } from "react";
import {
  Trash2,
  Edit,
  Plus,
  FileText,
  Search,
  Calendar,
  User,
  X,
  Eye,
  MousePointerClick,
  BookOpen,
} from "lucide-react";
import DOMPurify from "dompurify";
import AdminForm from "../AdminForm/AdminForm";
import ConfirmationModal from "../ConfirmationModal/ConfirmationModal";
import { useAdminFetch } from "@/hooks/useAdminFetch";
import { Card, Spinner, StatCard, cx, formatNumber } from "../Admin/ui";

/* ─── tiny helpers ─────────────────────────────────────────── */

const formatDate = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleDateString("el-GR", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

/* ─── sub-components ───────────────────────────────────────── */

const Feedback = ({ message, type }) => {
  if (!message) return null;
  return (
    <div
      role="status"
      className={cx(
        "fixed top-5 right-5 z-[9999] flex items-center gap-3 px-5 py-3 rounded-xl shadow-xl text-sm font-medium border",
        type === "success"
          ? "bg-emerald-50 text-emerald-800 border-emerald-200"
          : "bg-red-50 text-red-800 border-red-200"
      )}
    >
      <span
        className={cx(
          "w-2 h-2 rounded-full flex-shrink-0",
          type === "success" ? "bg-emerald-500" : "bg-red-500"
        )}
      />
      {message}
    </div>
  );
};

const EmptyState = ({ onAdd }) => (
  <div className="flex flex-col items-center justify-center py-24 text-center">
    <div className="w-16 h-16 rounded-2xl bg-[#E8F4FC] dark:bg-[#1A9EDB]/15 flex items-center justify-center mb-4">
      <FileText className="h-7 w-7 text-[#1A9EDB]" />
    </div>
    <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-100 mb-1">No articles yet</h3>
    <p className="text-sm text-slate-400 mb-6 max-w-xs">
      Start building your content library by adding your first article.
    </p>
    <button
      onClick={onAdd}
      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1A9EDB] text-white text-sm font-semibold hover:bg-[#1589c4] transition-colors shadow-sm"
    >
      <Plus className="h-4 w-4" />
      Add first article
    </button>
  </div>
);

const Metric = ({ icon: Icon, value, label }) => (
  <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-300" title={label}>
    <Icon className="h-3.5 w-3.5 text-[#1A9EDB]" />
    <span className="tabular-nums font-semibold">{formatNumber(value)}</span>
    <span className="hidden sm:inline text-slate-400">{label}</span>
  </span>
);

const ArticleRow = ({ article, stats, onEdit, onDelete }) => (
  <div className="group relative bg-white dark:bg-[#111C2E] border border-slate-200 dark:border-white/10 rounded-xl p-5 hover:border-slate-300 dark:hover:border-white/20 hover:shadow-md transition-all duration-150">
    {/* status strip */}
    <div className="absolute left-0 top-4 bottom-4 w-[3px] rounded-full bg-[#1A9EDB] rounded-l-xl" />

    <div className="flex items-start gap-4 pl-3">
      {/* thumbnail */}
      {article.thumbnail ? (
        <img
          src={article.thumbnail}
          alt={article.title}
          className="w-20 h-20 object-cover rounded-lg border border-slate-100 dark:border-white/10 flex-shrink-0"
        />
      ) : (
        <div className="w-20 h-20 rounded-lg bg-[#E8F4FC] dark:bg-[#1A9EDB]/15 flex items-center justify-center flex-shrink-0">
          <FileText className="h-7 w-7 text-[#1A9EDB]/50" />
        </div>
      )}

      {/* body */}
      <div className="flex-1 min-w-0">
        <h3 className="font-semibold text-slate-800 dark:text-white text-base leading-snug mb-1 line-clamp-1">
          {article.title}
        </h3>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mb-2">
          <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
            <User className="h-3 w-3" />
            {article.author}
          </span>
          <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
            <Calendar className="h-3 w-3" />
            {formatDate(article.publishedDate)}
          </span>
        </div>

        {article.previewText && (
          <p className="text-sm text-slate-500 dark:text-slate-300 italic mb-1.5 line-clamp-1">
            "{article.previewText}"
          </p>
        )}

        <div
          className="text-sm text-slate-400 line-clamp-1"
          dangerouslySetInnerHTML={{
            __html: DOMPurify.sanitize(article.content),
          }}
        />

        {stats && (
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1 mt-3 pt-3 border-t border-slate-100 dark:border-white/10">
            <Metric icon={MousePointerClick} value={stats.clicks} label="clicks" />
            <Metric icon={Eye} value={stats.views} label="views" />
            <Metric icon={BookOpen} value={stats.reads} label="reads" />
            <span className="text-[11px] text-slate-400 ml-auto">last 30 days</span>
          </div>
        )}
      </div>

      {/* actions */}
      <div className="flex items-center gap-2 flex-shrink-0 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
        <button
          onClick={() => onEdit(article)}
          title="Edit article"
          aria-label={`Edit ${article.title}`}
          className="p-2 rounded-lg border border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-300 hover:bg-[#E8F4FC] dark:hover:bg-[#1A9EDB]/15 hover:border-[#1A9EDB] hover:text-[#1A9EDB] transition-colors"
        >
          <Edit className="h-4 w-4" />
        </button>
        <button
          onClick={() => onDelete(article.id)}
          title="Delete article"
          aria-label={`Delete ${article.title}`}
          className="p-2 rounded-lg border border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-300 hover:bg-red-50 dark:hover:bg-red-500/10 hover:border-red-300 hover:text-red-600 transition-colors"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  </div>
);

const Modal = ({ children, onClose }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
    <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose} />
    <div className="relative bg-white rounded-2xl w-full max-w-4xl max-h-[92vh] overflow-y-auto shadow-2xl text-slate-800">
      <button
        onClick={onClose}
        aria-label="Close"
        className="absolute top-4 right-4 z-10 p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
      >
        <X className="h-5 w-5" />
      </button>
      {children}
    </div>
  </div>
);

/* ─── main component ───────────────────────────────────────── */

// Rendered inside AdminShell, which already handles sign-in and navigation.
const ArticleMonitoring = () => {
  const [articles, setArticles] = useState([]);
  const [editingArticle, setEditingArticle] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [feedback, setFeedback] = useState({ message: "", type: "" });
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [articleToDeleteId, setArticleToDeleteId] = useState(null);
  const [search, setSearch] = useState("");

  // Per-article numbers from the blog tracking (optional: rows work without it).
  const blogStats = useAdminFetch("/api/admin/analytics/blog?days=30");
  const statsById = useMemo(() => {
    const map = new Map();
    for (const row of blogStats.data?.articles || []) map.set(String(row.id), row);
    return map;
  }, [blogStats.data]);

  const showFeedback = (message, type = "success") => {
    setFeedback({ message, type });
    setTimeout(() => setFeedback({ message: "", type: "" }), 5000);
  };

  useEffect(() => {
    const fetchArticles = async () => {
      try {
        const response = await fetch("/api/articles");
        if (!response.ok) throw new Error("Failed to fetch articles");
        const data = await response.json();
        setArticles(data);
      } catch (error) {
        console.error("Error fetching articles:", error);
        showFeedback("Error loading articles", "error");
      } finally {
        setIsLoading(false);
      }
    };
    fetchArticles();
  }, []);

  const handleDeleteArticle = (articleId) => {
    setArticleToDeleteId(articleId);
    setIsConfirmModalOpen(true);
  };

  const confirmDeletion = async () => {
    const articleId = articleToDeleteId;
    setIsConfirmModalOpen(false);
    setArticleToDeleteId(null);
    if (!articleId) return;
    try {
      const response = await fetch(`/api/articles?id=${articleId}`, {
        method: "DELETE",
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to delete article");
      setArticles((current) => current.filter((a) => a.id !== articleId));
      showFeedback("Article removed successfully.", "success");
    } catch (error) {
      showFeedback(error.message || "Error deleting article", "error");
    }
  };

  const handleUpdateArticle = async (updatedData) => {
    try {
      const response = await fetch("/api/articles", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...updatedData, id: editingArticle.id }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to update article");
      setArticles(articles.map((a) => (a.id === data.id ? data : a)));
      setEditingArticle(null);
      showFeedback("Article updated.", "success");
    } catch (error) {
      showFeedback(error.message || "Error updating article", "error");
    }
  };

  const handleAddArticle = async (newArticleData) => {
    try {
      const response = await fetch("/api/articles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newArticleData),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to add article");
      setArticles((prev) => [data, ...prev]);
      setIsAddModalOpen(false);
      showFeedback("Article published.", "success");
    } catch (error) {
      showFeedback(error.message || "Error adding article", "error");
    }
  };

  const filtered = articles.filter(
    (a) =>
      a.title?.toLowerCase().includes(search.toLowerCase()) ||
      a.author?.toLowerCase().includes(search.toLowerCase())
  );

  const publishedThisMonth = articles.filter((a) => {
    const d = new Date(a.publishedDate);
    const now = new Date();
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  }).length;

  return (
    <div className="max-w-5xl mx-auto">
      <Feedback message={feedback.message} type={feedback.type} />

      {/* toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400 pointer-events-none" />
          <input
            type="text"
            placeholder="Search articles…"
            aria-label="Search articles"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-sm bg-white dark:bg-[#111C2E] border border-slate-200 dark:border-white/10 rounded-lg placeholder-slate-400 text-slate-700 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#1A9EDB]/30 focus:border-[#1A9EDB] transition"
          />
        </div>
        <button
          onClick={() => setIsAddModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#1A9EDB] text-white text-sm font-semibold hover:bg-[#1589c4] active:bg-[#1175aa] transition-colors shadow-sm"
        >
          <Plus className="h-4 w-4" />
          New article
        </button>
      </div>

      {/* stats row */}
      {!isLoading && articles.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-8">
          <StatCard label="Total articles" value={articles.length} hint="All time" />
          <StatCard label="This month" value={publishedThisMonth} hint="Published" />
          <StatCard
            label="Authors"
            value={new Set(articles.map((a) => a.author)).size}
            hint="Unique contributors"
          />
        </div>
      )}

      {/* list */}
      {isLoading ? (
        <div className="flex items-center justify-center py-24">
          <Spinner className="w-8 h-8" />
        </div>
      ) : filtered.length === 0 && search ? (
        <Card className="flex flex-col items-center justify-center py-20 text-center">
          <Search className="h-8 w-8 text-slate-300 mb-3" />
          <p className="text-slate-500 dark:text-slate-300 text-sm">
            No articles match <span className="font-semibold">"{search}"</span>
          </p>
          <button onClick={() => setSearch("")} className="mt-3 text-xs text-[#1A9EDB] hover:underline">
            Clear search
          </button>
        </Card>
      ) : articles.length === 0 ? (
        <EmptyState onAdd={() => setIsAddModalOpen(true)} />
      ) : (
        <div className="space-y-3">
          {filtered.map((article) => (
            <ArticleRow
              key={article.id}
              article={article}
              stats={statsById.get(String(article.id))}
              onEdit={setEditingArticle}
              onDelete={handleDeleteArticle}
            />
          ))}
        </div>
      )}

      {/* ── Edit modal ── */}
      {editingArticle && (
        <Modal onClose={() => setEditingArticle(null)}>
          <AdminForm
            initialArticle={editingArticle}
            onSubmit={handleUpdateArticle}
            onCancel={() => setEditingArticle(null)}
          />
        </Modal>
      )}

      {/* ── Add modal ── */}
      {isAddModalOpen && (
        <Modal onClose={() => setIsAddModalOpen(false)}>
          <AdminForm onSubmit={handleAddArticle} onCancel={() => setIsAddModalOpen(false)} />
        </Modal>
      )}

      {/* ── Confirm delete ── */}
      {isConfirmModalOpen && (
        <ConfirmationModal
          title="Delete article?"
          message="This action is permanent and cannot be undone."
          onConfirm={confirmDeletion}
          onCancel={() => {
            setIsConfirmModalOpen(false);
            setArticleToDeleteId(null);
          }}
        />
      )}
    </div>
  );
};

export default ArticleMonitoring;
