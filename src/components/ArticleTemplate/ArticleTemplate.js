"use client";

import { useEffect, useRef, useState } from "react";
import Navbar from "../NavBar/Navbar";
import Footer from "../Footer/Footer";
import { useArticleReadTracking } from "@/hooks/useArticleTracking";
import { prettyTitle } from "@/lib/typography";
import "./article.css";

export default function ArticleTemplate({
  id,
  title,
  content,
  publishedDate,
  heroImage,
  author,
  tags = [],
}) {
  const [articleData, setArticleData] = useState({
    title,
    content,
    publishedDate,
    heroImage,
    author,
    tags,
  });

  const formatDate = (date) => {
    const parsedDate = new Date(date);
    return isNaN(parsedDate.getTime())
      ? "Unknown Date"
      : parsedDate.toLocaleDateString('el-GR', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        });
  };

  // Blog analytics: records a view, and a "read" once the visitor has scrolled
  // through most of the article and spent some time on it.
  const articleRef = useRef(null);
  useArticleReadTracking(id, articleRef);

  // Thin reading-progress bar across the top of the page.
  const progressRef = useRef(null);
  useEffect(() => {
    const update = () => {
      const el = articleRef.current;
      if (!el || !progressRef.current) return;
      const rect = el.getBoundingClientRect();
      const total = rect.height - window.innerHeight * 0.6;
      const done = Math.min(1, Math.max(0, -rect.top / Math.max(total, 1)));
      progressRef.current.style.setProperty("--progress", String(done));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  useEffect(() => {
    // Poll for updates every 5 seconds (optional)
    // Remove this if you don't need real-time updates
    const interval = setInterval(async () => {
      try {
        const response = await fetch('/api/articles');
        const articles = await response.json();
        const updatedArticle = articles.find(a => a.id === id);
        
        if (updatedArticle) {
          setArticleData({
            title: updatedArticle.title,
            content: updatedArticle.content,
            publishedDate: updatedArticle.publishedDate,
            heroImage: updatedArticle.heroImage,
            author: updatedArticle.author,
            tags: updatedArticle.tags || [],
          });
        }
      } catch (error) {
        console.error('Error checking for updates:', error);
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [id]);

  const hasHero = Boolean(articleData.heroImage);
  const dateText = formatDate(articleData.publishedDate);
  const parsed = new Date(articleData.publishedDate);
  const isoDate = Number.isNaN(parsed.getTime()) ? undefined : parsed.toISOString();

  return (
    <div className="font-sans bg-paper text-ink min-h-screen overflow-hidden">
      <div ref={progressRef} className="reading-progress" aria-hidden="true" />
      <Navbar />

      {/* Title block: photo hero when the article has one, otherwise an ink band */}
      <header className="relative bg-ink text-white overflow-hidden isolate">
        {hasHero && (
          <>
            <img
              src={articleData.heroImage}
              alt=""
              className="absolute inset-0 w-full h-full object-cover opacity-60"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/60 to-ink/30" />
          </>
        )}
        {!hasHero && (
          <>
            <div className="hidden lg:block absolute -z-10 bottom-[-14%] right-[4vw] w-[min(17vw,240px)] aspect-square bg-brand opacity-90" />
            <div className="hidden lg:block absolute -z-10 bottom-[8%] right-[calc(4vw+min(8vw,120px))] w-[min(17vw,240px)] aspect-square bg-brand-deep mix-blend-multiply opacity-90" />
          </>
        )}
        <div className={`relative max-w-4xl mx-auto px-6 ${hasHero ? "pt-48 md:pt-64" : "pt-36 md:pt-44"} pb-12 md:pb-16`}>
          <div className="w-20 h-2 bg-brand mb-8" />
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black tracking-tight leading-[1.08] text-balance">
            {prettyTitle(articleData.title)}
          </h1>
          {articleData.tags?.length > 0 && (
            <ul className="mt-6 flex flex-wrap gap-2" aria-label="Tags">
              {articleData.tags.map((tag) => (
                <li key={tag}>
                  <a
                    href={`/blog?tag=${encodeURIComponent(tag)}`}
                    className="inline-block border border-white/40 px-3 py-1 text-sm font-bold text-white hover:bg-brand hover:border-brand hover:text-ink transition-colors"
                  >
                    {tag}
                  </a>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-1 text-white/80">
            <span className="font-bold text-white">{articleData.author}</span>
            <span className="text-brand">•</span>
            <time dateTime={isoDate}>
              {dateText}
            </time>
          </div>
        </div>
      </header>

      {/* Article body */}
      <article ref={articleRef} className="max-w-3xl mx-auto px-6 py-14 md:py-20">
        <div
          className="article-body prose prose-lg max-w-none text-ink/85 prose-headings:text-ink prose-headings:font-black prose-headings:tracking-tight prose-h2:text-3xl md:prose-h2:text-4xl prose-h3:text-2xl prose-a:text-brand-deep hover:prose-a:text-brand-dark prose-strong:text-ink prose-img:rounded-none prose-img:shadow-md"
          dangerouslySetInnerHTML={{ __html: articleData.content }}
        />

        <div className="mt-16 pt-8 border-t border-ink/15 text-center">
          <a href="/blog" className="btn btn-ink">
            ← Πίσω στο Blog
          </a>
        </div>
      </article>

      <Footer />
    </div>
  );
}
