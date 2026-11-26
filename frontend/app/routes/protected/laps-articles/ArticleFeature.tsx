import type { Article } from "@/types";
import { Button } from "@/components/ui/button";
import { formatWhen } from "@/components/laps/format";
import { Newspaper, Pencil, Send } from "lucide-react";

export default function ArticleFeature({
  article,
  onEdit,
  onPublish,
  publishing,
}: {
  article: Article | null;
  onEdit: (article: Article) => void;
  onPublish: (id: string) => void;
  publishing: boolean;
}) {
  if (!article) {
    return (
      <div className="article-rise article-rise-d1 flex min-h-60 flex-col items-center justify-center rounded-[28px] bg-white px-6 text-center shadow-[0_14px_36px_-26px_rgba(15,23,42,0.35)] dark:bg-card">
        <span className="mb-3 flex size-14 items-center justify-center rounded-2xl bg-[#012360]/[0.07] text-[#012360] dark:bg-white/10 dark:text-blue-100">
          <Newspaper className="size-6" />
        </span>
        <p className="text-base font-semibold">No story selected</p>
        <p className="mt-1 max-w-sm text-sm text-muted-foreground">
          Draft your first association news piece in the studio, or pick one
          from the board below.
        </p>
      </div>
    );
  }

  return (
    <div
      key={article._id}
      className="article-rise article-rise-d1 article-feature-in overflow-hidden rounded-[28px] bg-white shadow-[0_14px_36px_-26px_rgba(15,23,42,0.35)] dark:bg-card"
    >
      <div className="grid gap-0 lg:grid-cols-[1.35fr_1fr]">
        <div className="relative bg-white p-3 dark:bg-card lg:p-4">
          <div className="relative overflow-hidden rounded-[1.35rem] bg-[#E8EEF7] dark:bg-[#0b1a36]">
            {article.coverUrl ? (
              <img
                src={article.coverUrl}
                alt=""
                className="aspect-16/10 w-full object-cover object-center"
              />
            ) : (
              <div className="flex aspect-16/10 w-full items-center justify-center">
                <Newspaper className="size-12 text-[#012360]/30 dark:text-white/25" />
              </div>
            )}
            <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/55 to-transparent p-4 pt-16 text-white lg:hidden">
              <p className="text-lg font-semibold leading-tight">{article.title}</p>
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-4 p-5 sm:p-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#012360] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-white">
                {article.status === "published" ? "Live" : "Draft"}
              </span>
              <span className="text-xs text-muted-foreground">
                /{article.slug}
              </span>
            </div>
            <h3 className="hidden text-xl font-semibold tracking-tight lg:block">
              {article.title}
            </h3>
            <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">
              {article.excerpt ||
                article.body?.slice(0, 160) ||
                "No excerpt yet."}
            </p>
            <p className="text-xs text-muted-foreground">
              {article.publishedAt
                ? `Published ${formatWhen(article.publishedAt)}`
                : `Updated ${formatWhen(article.updatedAt)}`}
            </p>
            {(article.tags ?? []).length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {article.tags.slice(0, 4).map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-[#F4F6F9] px-2.5 py-1 text-[11px] font-medium text-foreground dark:bg-white/10"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            ) : null}
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              className="rounded-full"
              onClick={() => onEdit(article)}
            >
              <Pencil className="size-3.5" />
              Edit story
            </Button>
            {article.status !== "published" ? (
              <Button
                size="sm"
                variant="outline"
                className="rounded-full"
                disabled={publishing}
                onClick={() => onPublish(article._id)}
              >
                <Send className="size-3.5" />
                Publish
              </Button>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
