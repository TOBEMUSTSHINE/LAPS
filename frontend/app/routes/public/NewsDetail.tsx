import { Link, useParams } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { getArticleBySlug } from "@/lib/api";
import { formatWhen, queryError } from "@/components/laps/format";
import { ArrowPill } from "./shell/primitives";

export function meta() {
  return [{ title: "Story · LAPS" }];
}

export default function NewsDetail() {
  const { slug = "" } = useParams();
  const article = useQuery({
    queryKey: ["article", slug],
    queryFn: () => getArticleBySlug(slug),
    enabled: Boolean(slug),
  });

  if (article.isLoading) {
    return (
      <p className="pub-wrap py-12 text-sm text-(--pub-grey)">
        Loading story…
      </p>
    );
  }
  if (article.isError) {
    return (
      <div className="pub-wrap space-y-4 py-12">
        <p className="text-sm text-destructive">{queryError(article.error)}</p>
        <ArrowPill to="/news" tone="soft">
          Back to news
        </ArrowPill>
      </div>
    );
  }

  const story = article.data!;
  return (
    <article className="pub-wrap max-w-3xl space-y-5 py-10 sm:py-14">
      <Link
        to="/news"
        className="text-sm font-semibold text-(--pub-ink) underline-offset-4 hover:underline"
      >
        ← All news
      </Link>
      <h1 className="font-display text-4xl font-bold tracking-tight text-(--pub-ink)">
        {story.title}
      </h1>
      <p className="text-sm text-(--pub-grey)">
        {formatWhen(story.publishedAt || story.createdAt)}
      </p>
      <div className="flex flex-wrap gap-2">
        {story.tags?.map((tag) => (
          <span
            key={tag}
            className="rounded-full bg-(--pub-muted) px-3 py-1 text-xs font-semibold text-(--pub-ink)"
          >
            {tag}
          </span>
        ))}
      </div>
      {story.coverUrl ? (
        <div className="rounded-[1.75rem] border border-(--pub-line) bg-white p-3 dark:bg-card">
          <div className="overflow-hidden rounded-[1.35rem] bg-(--pub-muted)">
            <img
              src={story.coverUrl}
              alt=""
              className="aspect-16/10 w-full object-cover object-center"
            />
          </div>
        </div>
      ) : null}
      {story.excerpt ? (
        <p className="text-lg text-(--pub-grey)">{story.excerpt}</p>
      ) : null}
      <div className="whitespace-pre-wrap text-[15px] leading-8 text-(--pub-ink)/90">
        {story.body}
      </div>
    </article>
  );
}
