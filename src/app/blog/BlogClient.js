"use client";

import React, { useState, useEffect } from "react";
import Navbar from "@/components/NavBar/Navbar";
import Link from "next/link";
import Footer from "@/components/Footer/Footer";
import ScrollIndicator from "@/components/ScrollIndicator/ScrollIndicator";
import { ArrowUpRight } from "lucide-react";
import { useArticleTracker } from "@/hooks/useArticleTracking";
import { prettyTitle } from "@/lib/typography";

function BlogClient() {
  const [showTitle, setShowTitle] = useState(false);
  const [articles, setArticles] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const { track } = useArticleTracker();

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

  // Helper function to strip HTML tags and get plain text
  const stripHtml = (html) => {
    const tmp = document.createElement("DIV");
    tmp.innerHTML = html;
    return tmp.textContent || tmp.innerText || "";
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

      <div className="wrap py-20 md:py-28 text-ink">
        {isLoading ? (
          <div className="text-center text-xl py-20">Loading articles...</div>
        ) : articles.length === 0 ? (
          <div className="text-center text-xl py-20">No articles found</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {articles.map((article, index) => {
              const featured = index === 0;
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