"use client";

import React, { useState, useEffect, useMemo } from "react";
import Navbar from "@/components/NavBar/Navbar";
import Link from "next/link";
import Footer from "@/components/Footer/Footer";
import ScrollIndicator from "@/components/ScrollIndicator/ScrollIndicator";
import { ArrowUpRight, Search, X } from "lucide-react";
import { useArticleTracker } from "@/hooks/useArticleTracking";
import { prettyTitle } from "@/lib/typography";
import { foldText } from "@/lib/tags";

function BlogClient() {
  const [showTitle, setShowTitle] = useState(false);
  const [articles, setArticles] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const { track } = useArticleTracker();
  const [query, setQuery] = useState("");
  const [activeTag, setActiveTag] = useState("");

  // Start from a shared link such as /blog?tag=PR or /blog?q=...
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setActiveTag(params.get("tag") || "");
    setQuery(params.get("q") || "");
  }, []);

  // Keep the address bar in step so a filtered view can be shared.
  useEffect(() => {
    const params = new URLSearchParams();
    if (activeTag) params.set("tag", activeTag);
    if (query.trim()) params.set("q", query.trim());
    const qs = params.toString();
    window.history.replaceState(null, "", qs ? `?${qs}` : window.location.pathname);
  }, [activeTag, query]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowTitle(true);
    }, 100);

    const fetchArticles = async () => {
      try {
        const response = await fetch("/api/articles");
        if (!response.ok) {
          throw new Error("Failed to fetch articles");
        }
        const data = await response.json();
        setArticles(data);
        setIsLoading(false);
      } catch (error) {
        console.error("Error fetching articles:", error);
        setIsLoading(false);
      }
    };

    fetchArticles();

    return () => clearTimeout(timer);
  }, []);

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('el-GR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  // Plain text of an HTML string (parsed in an inert document, so nothing runs).
  const stripHtml = (html) =>
    new DOMParser().parseFromString(html || "", "text/html").body.textContent || "";

  // One searchable, accent-insensitive string per article.
  const indexed = useMemo(
    () =>
      articles.map((article) => ({
        article,
        text: foldText(
          [
            article.title,
            article.previewText,
            stripHtml(article.content),
            article.author,
            (article.tags || []).join(" "),
          ].join(" ")
        ),
      })),
    [articles]
  );

  // Tags with how many articles use them, most used first.
  const tagCounts = useMemo(() => {
    const counts = new Map();
    for (const { tags = [] } of articles) {
      for (const tag of tags) {
        const key = foldText(tag);
        const entry = counts.get(key) || { tag, count: 0 };
        entry.count += 1;
        counts.set(key, entry);
      }
    }
    return [...counts.values()].sort((x, y) => y.count - x.count || x.tag.localeCompare(y.tag, "el"));
  }, [articles]);

  const visible = useMemo(() => {
    const words = foldText(query).split(/\s+/).filter(Boolean);
    const tagKey = foldText(activeTag);
    return indexed
      .filter(({ article, text }) => {
        if (tagKey && !(article.tags || []).some((tag) => foldText(tag) === tagKey)) return false;
        return words.every((word) => text.includes(word));
      })
      .map(({ article }) => article);
  }, [indexed, query, activeTag]);

  const isFiltering = Boolean(query.trim() || activeTag);
  const resetFilters = () => {
    setQuery("");
    setActiveTag("");
  };

  return (
    <div className="bg-paper text-ink min-h-screen overflow-hidden">
      <Navbar />
      <div className="hero">
        <img
          className="hero-media"
          src="images/NEWS.jpg"
          alt="Background Image"
        />
        <div className="hero-shade"></div>
        <div className="hero-inner">
          <div className="hero-copy">
            <h1
              className={`hero-title transition-all duration-1000 ease-out ${
                showTitle
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 translate-y-8"
              }`}
            >
              Blog
            </h1>
          </div>
        </div>
      </div>
      <ScrollIndicator />

      <div className="wrap py-16 md:py-24 text-ink">
        {!isLoading && articles.length > 0 && (
          <div className="mb-10 space-y-5">
            <div className="relative max-w-2xl">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-ink/45 pointer-events-none" aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Αναζήτηση στο blog…"
                aria-label="Αναζήτηση στο blog"
                className="w-full bg-white border border-ink/20 focus:border-ink focus:outline-none focus:shadow-[6px_6px_0_0_#37C1DE] transition-shadow pl-12 pr-12 py-3.5 text-lg placeholder:text-ink/40"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Καθαρισμός αναζήτησης"
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-ink/50 hover:text-ink"
                >
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>

            {tagCounts.length > 0 && (
              <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Tags">
                <button
                  type="button"
                  onClick={() => setActiveTag("")}
                  aria-pressed={!activeTag}
                  className={`px-3.5 py-1.5 text-sm font-bold border transition-colors ${
                    !activeTag ? "bg-ink text-white border-ink" : "bg-white text-ink/75 border-ink/20 hover:border-ink"
                  }`}
                >
                  Όλα
                </button>
                {tagCounts.map(({ tag, count }) => {
                  const active = foldText(tag) === foldText(activeTag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => setActiveTag(active ? "" : tag)}
                      aria-pressed={active}
                      className={`px-3.5 py-1.5 text-sm font-bold border transition-colors ${
                        active ? "bg-brand text-ink border-brand" : "bg-white text-ink/75 border-ink/20 hover:border-ink"
                      }`}
                    >
                      {tag} <span className="opacity-50 font-medium">{count}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {isFiltering && (
              <p className="text-sm text-ink/60" aria-live="polite">
                {visible.length} {visible.length === 1 ? "άρθρο" : "άρθρα"}
                <button type="button" onClick={resetFilters} className="ml-3 font-bold text-brand-deep hover:underline">
                  Καθαρισμός
                </button>
              </p>
            )}
          </div>
        )}

        {isLoading ? (
          <div className="text-center text-xl py-20">Loading articles...</div>
        ) : articles.length === 0 ? (
          <div className="text-center text-xl py-20">No articles found</div>
        ) : visible.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-2xl font-black tracking-tight mb-4">Δεν βρέθηκαν άρθρα</p>
            <button type="button" onClick={resetFilters} className="btn btn-ink">
              Καθαρισμός
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {visible.map((article, index) => {
              const featured = index === 0 && !isFiltering;
              const summary = (
                article.previewText || `${stripHtml(article.content).substring(0, 150)}...`
              );
              return (
                <Link
                  key={article.id}
                  href={`/articles/${article.id}`}
                  onClick={() => track(article.id, "click")}
                  onAuxClick={() => track(article.id, "click")}
                  className={`group relative flex flex-col bg-white border border-ink/10 hover:border-ink transition-all duration-300 hover:-translate-y-1 hover:shadow-[10px_10px_0_0_#37C1DE] ${
                    featured ? "md:col-span-2 lg:col-span-3 lg:flex-row" : ""
                  }`}
                >
                  {/* Image, or the brand squares when the article has none */}
                  <div
                    className={`relative overflow-hidden bg-ink flex-shrink-0 ${
                      featured ? "h-56 md:h-72 lg:h-auto lg:w-[42%]" : "aspect-[16/10]"
                    }`}
                  >
                    {article.thumbnail ? (
                      <img
                        src={article.thumbnail}
                        alt={article.title}
                        className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <>
                        <div className="absolute top-[14%] right-[14%] w-[44%] aspect-square bg-brand transition-transform duration-500 group-hover:-translate-x-2" />
                        <div className="absolute top-[34%] right-[34%] w-[44%] aspect-square bg-brand-deep mix-blend-multiply transition-transform duration-500 group-hover:translate-x-2" />
                      </>
                    )}
                  </div>

                  <div className={`flex flex-col flex-1 p-7 ${featured ? "md:p-10 lg:p-12 justify-center" : "md:p-8"}`}>
                    <p className="text-xs font-bold uppercase tracking-widest text-brand-deep mb-4">
                      {formatDate(article.publishedDate)}
                    </p>
                    <h2
                      className={`font-black tracking-tight text-ink leading-[1.12] mb-4 group-hover:text-brand-deep transition-colors ${
                        featured ? "text-3xl md:text-4xl lg:text-5xl" : "text-2xl"
                      }`}
                    >
                      {prettyTitle(article.title)}
                    </h2>
                    <p className={`text-ink/70 leading-relaxed ${featured ? "text-lg md:text-xl line-clamp-4" : "line-clamp-3"}`}>
                      {summary}
                    </p>
                    {article.tags?.length > 0 && (
                      <ul className="mt-5 flex flex-wrap gap-1.5" aria-label="Tags">
                        {article.tags.slice(0, 4).map((tag) => (
                          <li key={tag} className="border border-ink/20 px-2.5 py-0.5 text-xs font-bold text-ink/70">
                            {tag}
                          </li>
                        ))}
                      </ul>
                    )}
                    <div className="mt-auto pt-6 flex items-center justify-between text-sm">
                      <span className="font-bold text-ink/70">{article.author}</span>
                      <span className="w-10 h-10 flex items-center justify-center bg-ink text-white group-hover:bg-brand group-hover:text-ink transition-colors">
                        <ArrowUpRight className="w-5 h-5" aria-hidden="true" />
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}

export default BlogClient;