import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { createArticle, deleteArticle, listArticles, updateArticle } from "@/lib/articles-db";

// Reading articles is public (the blog uses it); changing them needs the admin session.
async function requireAdmin() {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return null;
}

export async function GET(request) {
  try {
    const id = new URL(request.url).searchParams.get("id");
    if (id) {
      const article = await listArticles({ id });
      if (!article) return NextResponse.json({ error: "Article not found" }, { status: 404 });
      return NextResponse.json(article);
    }
    return NextResponse.json(await listArticles());
  } catch (error) {
    console.error("Error fetching articles:", error);
    return NextResponse.json([], { status: 200 });
  }
}

export async function POST(request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const newArticle = await request.json();

    if (!newArticle.title || !newArticle.content) {
      return NextResponse.json(
        { error: "Title and content are required" },
        { status: 400 }
      );
    }

    return NextResponse.json(await createArticle(newArticle), { status: 201 });
  } catch (error) {
    console.error("Error adding article:", error);
    return NextResponse.json(
      { error: "Failed to add article: " + error.message },
      { status: 500 }
    );
  }
}

export async function PUT(request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const updatedArticle = await request.json();

    if (!updatedArticle.id || !updatedArticle.title || !updatedArticle.content) {
      return NextResponse.json(
        { error: "ID, title, and content are required" },
        { status: 400 }
      );
    }

    const article = await updateArticle(updatedArticle);
    if (!article) {
      return NextResponse.json({ error: "Article not found" }, { status: 404 });
    }
    return NextResponse.json(article, { status: 200 });
  } catch (error) {
    console.error("Error updating article:", error);
    return NextResponse.json(
      { error: "Failed to update article: " + error.message },
      { status: 500 }
    );
  }
}

export async function DELETE(request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const articleId = new URL(request.url).searchParams.get("id");
    if (!articleId) {
      return NextResponse.json(
        { error: "Article ID is required" },
        { status: 400 }
      );
    }

    if (!(await deleteArticle(articleId))) {
      return NextResponse.json({ error: "Article not found" }, { status: 404 });
    }

    return NextResponse.json(
      { message: "Article deleted successfully", success: true },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error deleting article:", error);
    return NextResponse.json(
      { error: "Failed to delete article: " + error.message },
      { status: 500 }
    );
  }
}
