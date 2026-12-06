import ArticleTemplate from "@/components/ArticleTemplate/ArticleTemplate";
import { notFound } from "next/navigation";
import { listArticles } from "@/lib/articles-db";

export default async function ArticlePage({ params }) {
  const article = await listArticles({ id: params.id });

  if (!article) {
    notFound();
  }

  return <ArticleTemplate {...article} />;
}
