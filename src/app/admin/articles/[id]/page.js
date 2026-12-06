import ArticleEditor from "@/components/Admin/ArticleEditor";

export const metadata = {
  title: "Edit article | 4Impact Admin",
};

export default function EditArticlePage({ params }) {
  return <ArticleEditor articleId={params.id} />;
}
