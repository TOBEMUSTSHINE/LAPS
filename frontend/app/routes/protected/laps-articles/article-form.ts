import type { Article } from "@/types";

export const emptyArticleForm = {
  title: "",
  excerpt: "",
  body: "",
  tags: "",
  coverUrl: "",
};

export type ArticleForm = typeof emptyArticleForm;

export function formFromArticle(article: Article): ArticleForm {
  return {
    title: article.title || "",
    excerpt: article.excerpt || "",
    body: article.body || "",
    tags: (article.tags ?? []).join(", "),
    coverUrl: article.coverUrl || "",
  };
}

export function tagsPayload(tags: string) {
  return tags
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);
}
