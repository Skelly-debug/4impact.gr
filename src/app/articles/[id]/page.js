import ArticleTemplate from "@/components/ArticleTemplate/ArticleTemplate";
import { notFound } from "next/navigation";
import { listArticles } from "@/lib/articles-db";
import { SITE_NAME, SITE_URL, DEFAULT_OG_IMAGE, absoluteUrl } from "@/lib/site";

function plainText(html = "") {
  return String(html).replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
}

function descriptionOf(article) {
  const text = article.previewText?.trim() || plainText(article.content);
  return text.length > 200 ? `${text.slice(0, 197).trimEnd()}…` : text;
}

export async function generateMetadata({ params }) {
  const article = await listArticles({ id: params.id });
  if (!article) return { title: "Το άρθρο δεν βρέθηκε", robots: { index: false } };

  const image = absoluteUrl(article.heroImage || article.thumbnail);
  const description = descriptionOf(article);
  return {
    title: article.title,
    description,
    alternates: { canonical: `/articles/${encodeURIComponent(params.id)}` },
    openGraph: {
      type: "article",
      title: article.title,
      description,
      publishedTime: article.publishedDate ? new Date(article.publishedDate).toISOString() : undefined,
      authors: article.author ? [article.author] : undefined,
      tags: article.tags?.length ? article.tags : undefined,
      images: [image || DEFAULT_OG_IMAGE],
    },
    twitter: { card: "summary_large_image", title: article.title, description, images: [image || DEFAULT_OG_IMAGE.url] },
  };
}

export default async function ArticlePage({ params }) {
  const article = await listArticles({ id: params.id });

  if (!article) {
    notFound();
  }

  const image = absoluteUrl(article.heroImage || article.thumbnail);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: article.title,
    description: descriptionOf(article),
    datePublished: article.publishedDate ? new Date(article.publishedDate).toISOString() : undefined,
    image: image ? [image] : undefined,
    keywords: article.tags?.length ? article.tags.join(", ") : undefined,
    author: article.author ? { "@type": "Person", name: article.author } : undefined,
    publisher: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
    mainEntityOfPage: `${SITE_URL}/articles/${encodeURIComponent(params.id)}`,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <ArticleTemplate {...article} />
    </>
  );
}
