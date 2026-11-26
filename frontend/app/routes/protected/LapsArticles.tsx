import { useMemo, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { FileText, Search, Send } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  createArticle,
  deleteArticle,
  listManagedArticles,
  publishArticle,
  updateArticle,
} from "@/lib/api";
import { queryError } from "@/components/laps/format";
import { DashPage, PageHeader } from "@/components/dashboard/shell";
import { cn } from "@/lib/utils";
import type { Article } from "@/types";
import ArticleBoard from "./laps-articles/ArticleBoard";
import ArticleComposer from "./laps-articles/ArticleComposer";
import ArticleFeature from "./laps-articles/ArticleFeature";
import ArticleStyles from "./laps-articles/ArticleStyles";
import {
  emptyArticleForm,
  formFromArticle,
  tagsPayload,
  type ArticleForm,
} from "./laps-articles/article-form";

export function meta() {
  return [{ title: "Articles · LAPS" }];
}

type StatusFilter = "all" | "draft" | "published";

export default function LapsArticles() {
  const client = useQueryClient();
  const formRef = useRef<HTMLDivElement>(null);
  const articles = useQuery({
    queryKey: ["articles", "manage"],
    queryFn: listManagedArticles,
  });
  const [form, setForm] = useState<ArticleForm>(emptyArticleForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [filter, setFilter] = useState<StatusFilter>("all");
  const [search, setSearch] = useState("");
  const [featuredId, setFeaturedId] = useState<string | null>(null);

  const refresh = () => client.invalidateQueries({ queryKey: ["articles"] });
  const rows = articles.data ?? [];

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((article) => {
      if (filter !== "all" && article.status !== filter) return false;
      if (!q) return true;
      const hay = [
        article.title,
        article.excerpt,
        article.slug,
        ...(article.tags ?? []),
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [rows, filter, search]);

  const featured =
    filtered.find((article) => article._id === featuredId) ??
    filtered[0] ??
    null;

  const counts = useMemo(
    () => ({
      all: rows.length,
      draft: rows.filter((article) => article.status === "draft").length,
      published: rows.filter((article) => article.status === "published")
        .length,
    }),
    [rows],
  );

  const create = useMutation({
    mutationFn: () =>
      createArticle({
        title: form.title.trim(),
        excerpt: form.excerpt.trim() || undefined,
        body: form.body.trim(),
        coverUrl: form.coverUrl || undefined,
        tags: tagsPayload(form.tags),
      }),
    onSuccess: (created) => {
      toast.success("Draft saved");
      setForm(emptyArticleForm);
      setEditingId(null);
      if (created?._id) setFeaturedId(created._id);
      refresh();
    },
    onError: (error) => toast.error(queryError(error)),
  });

  const saveEdit = useMutation({
    mutationFn: () => {
      if (!editingId) throw new Error("Nothing to edit");
      return updateArticle(editingId, {
        title: form.title.trim(),
        excerpt: form.excerpt.trim(),
        body: form.body.trim(),
        coverUrl: form.coverUrl,
        tags: tagsPayload(form.tags),
      });
    },
    onSuccess: () => {
      toast.success("Article updated");
      setForm(emptyArticleForm);
      setEditingId(null);
      refresh();
    },
    onError: (error) => toast.error(queryError(error)),
  });

  const publish = useMutation({
    mutationFn: publishArticle,
    onSuccess: () => {
      toast.success("Article published");
      refresh();
    },
    onError: (error) => toast.error(queryError(error)),
  });

  const remove = useMutation({
    mutationFn: deleteArticle,
    onSuccess: (_data, id) => {
      toast.success("Article deleted");
      if (editingId === id) {
        setForm(emptyArticleForm);
        setEditingId(null);
      }
      if (featuredId === id) setFeaturedId(null);
      refresh();
    },
    onError: (error) => toast.error(queryError(error)),
  });

  const beginEdit = (article: Article) => {
    setEditingId(article._id);
    setFeaturedId(article._id);
    setForm(formFromArticle(article));
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const onSubmit = () => {
    if (!form.title.trim() || !form.body.trim()) {
      toast.error("Title and body are required");
      return;
    }
    if (editingId) {
      saveEdit.mutate();
      return;
    }
    create.mutate();
  };

  const busy = create.isPending || saveEdit.isPending;

  return (
    <DashPage className="min-w-0">
      <ArticleStyles />
      <PageHeader
        title="Articles"
        subtitle="Write, edit, and publish association news for the public site."
      />

      <div className="article-rise flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative min-w-0 flex-1 sm:max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search headlines, tags, slugs…"
            className="h-11 rounded-full border-0 bg-white pl-9 shadow-[0_10px_28px_-20px_rgba(15,23,42,0.35)] dark:bg-card"
          />
        </div>
        <div className="flex flex-wrap gap-1 rounded-full bg-white p-1 shadow-[0_10px_28px_-20px_rgba(15,23,42,0.35)] dark:bg-card">
          {(
            [
              { id: "all", label: "All" },
              { id: "draft", label: "Drafts" },
              { id: "published", label: "Live" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={cn(
                "rounded-full px-3.5 py-2 text-sm font-semibold transition",
                filter === tab.id
                  ? "bg-[#012360] text-white"
                  : "text-muted-foreground hover:bg-[#F4F6F9] dark:hover:bg-white/10",
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="article-rise article-rise-d1 grid gap-3 sm:grid-cols-3">
        {[
          {
            label: "All stories",
            value: counts.all,
            icon: FileText,
            hint: "In the newsroom",
          },
          {
            label: "Drafts",
            value: counts.draft,
            icon: FileText,
            hint: "Still cooking",
          },
          {
            label: "Published",
            value: counts.published,
            icon: Send,
            hint: "On the public site",
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-3xl bg-white p-4 shadow-[0_12px_32px_-24px_rgba(15,23,42,0.32)] dark:bg-card"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                  {stat.label}
                </p>
                <p className="mt-1 text-2xl font-semibold tabular-nums">
                  {stat.value}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">{stat.hint}</p>
              </div>
              <span className="flex size-10 items-center justify-center rounded-2xl bg-[#012360]/[0.07] text-[#012360] dark:bg-white/10 dark:text-blue-100">
                <stat.icon className="size-4" />
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-12">
        <div className="space-y-4 xl:col-span-7">
          <ArticleFeature
            article={featured}
            onEdit={beginEdit}
            onPublish={(id) => publish.mutate(id)}
            publishing={publish.isPending}
          />

          <div className="flex items-end justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold tracking-tight">
                News board
              </h2>
              <p className="text-xs text-muted-foreground">
                {filtered.length} shown · tap a card to feature it
              </p>
            </div>
          </div>

          <ArticleBoard
            articles={filtered}
            editingId={editingId}
            featuredId={featured?._id ?? null}
            onSelect={setFeaturedId}
            onEdit={beginEdit}
            onPublish={(id) => publish.mutate(id)}
            onDelete={(id) => {
              const article = rows.find((row) => row._id === id);
              if (
                window.confirm(
                  `Delete “${article?.title ?? "this article"}”?`,
                )
              ) {
                remove.mutate(id);
              }
            }}
            publishing={publish.isPending}
            deleting={remove.isPending}
          />
        </div>

        <div className="xl:col-span-5" ref={formRef}>
          <ArticleComposer
            form={form}
            setForm={setForm}
            editingId={editingId}
            busy={busy}
            onSubmit={onSubmit}
            onCancel={() => {
              setEditingId(null);
              setForm(emptyArticleForm);
            }}
          />
        </div>
      </div>
    </DashPage>
  );
}
