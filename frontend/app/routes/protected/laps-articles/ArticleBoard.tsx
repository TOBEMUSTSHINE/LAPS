import type { Article } from "@/types";
import { Button } from "@/components/ui/button";
import { formatWhen } from "@/components/laps/format";
import { Newspaper, Pencil, Send, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";

export default function ArticleBoard({
  articles,
  editingId,
  featuredId,
  onSelect,
  onEdit,
  onPublish,
  onDelete,
  publishing,
  deleting,
}: {
  articles: Article[];
  editingId: string | null;
  featuredId: string | null;
  onSelect: (id: string) => void;
  onEdit: (article: Article) => void;
  onPublish: (id: string) => void;
  onDelete: (id: string) => void;
  publishing: boolean;
  deleting: boolean;
}) {
  if (articles.length === 0) {
    return (
      <div className="article-rise article-rise-d3 rounded-[28px] bg-white px-4 py-12 text-center shadow-[0_14px_36px_-26px_rgba(15,23,42,0.35)] dark:bg-card">
        <p className="text-sm font-semibold">No articles in this view</p>
        <p className="mt-1 text-xs text-muted-foreground">
          Draft the first story in the studio.
        </p>
      </div>
    );
  }

  return (
    <div className="article-rise article-rise-d3 grid gap-3 sm:grid-cols-2">
      {articles.map((article, index) => {
        const progress = article.status === "published" ? 100 : 35;
        return (
          <article
            key={article._id}
            role="button"
            tabIndex={0}
            onClick={() => onSelect(article._id)}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                onSelect(article._id);
              }
            }}
            className={cn(
              "article-card cursor-pointer overflow-hidden rounded-3xl bg-white shadow-[0_12px_32px_-24px_rgba(15,23,42,0.32)] outline-none dark:bg-card",
              (editingId === article._id || featuredId === article._id) &&
                "ring-2 ring-[#012360]/25",
            )}
            style={{ animationDelay: `${index * 40}ms` }}
          >
            <div className="px-3 pt-3">
              <div className="relative overflow-hidden rounded-[1.15rem] bg-[#E8EEF7] dark:bg-[#0b1a36]">
                {article.coverUrl ? (
                  <img
                    src={article.coverUrl}
                    alt=""
                    className="aspect-16/10 w-full object-cover object-center"
                  />
                ) : (
                  <div className="flex aspect-16/10 w-full items-center justify-center">
                    <Newspaper className="size-8 text-[#012360]/25 dark:text-white/20" />
                  </div>
                )}
              </div>
            </div>
            <div className="space-y-3 p-4">
              <div className="space-y-1">
                <p className="line-clamp-2 text-sm font-semibold leading-snug">
                  {article.title}
                </p>
                <p className="text-[11px] text-muted-foreground">
                  /{article.slug}
                  {article.publishedAt
                    ? ` · ${formatWhen(article.publishedAt)}`
                    : ""}
                </p>
              </div>

              <div className="flex items-center justify-between gap-2 text-[11px]">
                <span
                  className={cn(
                    "rounded-full px-2 py-0.5 font-semibold",
                    article.status === "published"
                      ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"
                      : "bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300",
                  )}
                >
                  {article.status === "published" ? "Live" : "Draft"}
                </span>
                <span className="tabular-nums text-muted-foreground">
                  {progress}%
                </span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-[#EEF1F5] dark:bg-white/10">
                <div
                  className="h-full rounded-full bg-[#012360] transition-all duration-500 dark:bg-blue-400"
                  style={{ width: `${progress}%` }}
                />
              </div>

              <div
                className="flex flex-wrap gap-1.5"
                onClick={(event) => event.stopPropagation()}
                onKeyDown={(event) => event.stopPropagation()}
              >
                <Button
                  size="sm"
                  variant={editingId === article._id ? "default" : "outline"}
                  className="rounded-full"
                  onClick={() => onEdit(article)}
                >
                  <Pencil className="size-3.5" />
                  Edit
                </Button>
                {article.status !== "published" ? (
                  <Button
                    size="sm"
                    className="rounded-full"
                    disabled={publishing}
                    onClick={() => onPublish(article._id)}
                  >
                    <Send className="size-3.5" />
                    Publish
                  </Button>
                ) : null}
                <Button
                  size="sm"
                  variant="ghost"
                  className="rounded-full text-destructive"
                  disabled={deleting}
                  onClick={() => onDelete(article._id)}
                >
                  <Trash2 className="size-3.5" />
                </Button>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
