import { Link, useParams } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { getArticleBySlug } from "@/lib/api";
import {
  emphasizeSegments,
  formatWhen,
  paragraphsFromBody,
  queryError,
} from "@/components/laps/format";
import { ArrowPill } from "./shell/primitives";

export function meta() {
  return [{ title: "Story · LAPS" }];
}

function EmphasizedParagraph({ text }: { text: string }) {
  return (
    <p>
      {emphasizeSegments(text).map((segment, index) =>
        segment.type === "em" ? (
          <strong
            key={`${index}-${segment.value}`}
            className="font-semibold text-[#C8890A] dark:text-[#E8A317]"
          >
            {segment.value}
          </strong>
        ) : (
          <span key={`${index}-${segment.value.slice(0, 16)}`}>
            {segment.value}
          </span>
        ),
      )}
    </p>
  );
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
      <p className="mx-auto w-[min(48rem,calc(100%-2rem))] py-12 text-sm text-(--pub-grey) sm:w-[min(48rem,calc(100%-3rem))]">
        Loading story…
      </p>
    );
  }
  if (article.isError) {
    return (
      <div className="mx-auto w-[min(48rem,calc(100%-2rem))] space-y-4 py-12 sm:w-[min(48rem,calc(100%-3rem))]">
        <p className="text-sm text-destructive">{queryError(article.error)}</p>
        <ArrowPill to="/news" tone="soft">
          Back to news
        </ArrowPill>
      </div>
    );
  }

  const story = article.data!;
  const paragraphs = paragraphsFromBody(story.body || "", 70);

  return (
    <article className="mx-auto w-[min(48rem,calc(100%-2rem))] space-y-6 py-10 pb-[max(2.75rem,calc(1.5rem+env(safe-area-inset-bottom)))] sm:w-[min(48rem,calc(100%-3rem))] sm:space-y-7 sm:py-14">
      <Link
        to="/news"
        className="inline-flex text-sm font-semibold text-(--pub-ink) underline-offset-4 hover:underline"
      >
        ← All news
      </Link>
      <header className="space-y-3 sm:space-y-3.5">
        <h1 className="font-display text-[1.85rem] font-bold leading-[1.15] tracking-tight text-(--pub-ink) sm:text-4xl sm:leading-tight">
          {story.title}
        </h1>
        <p className="text-sm text-(--pub-grey)">
          {formatWhen(story.publishedAt || story.createdAt)}
        </p>
        {story.tags?.length ? (
          <div className="flex flex-wrap gap-2 pt-0.5">
            {story.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-(--pub-muted) px-3 py-1 text-xs font-semibold text-(--pub-ink) dark:bg-white/10 dark:text-[#eef3fb]"
              >
                {tag}
              </span>
            ))}
          </div>
        ) : null}
      </header>
      {story.coverUrl ? (
        <div className="rounded-[1.5rem] border border-(--pub-line) bg-white p-2.5 dark:bg-card sm:rounded-[1.75rem] sm:p-3">
          <div className="overflow-hidden rounded-[1.15rem] bg-(--pub-muted) sm:rounded-[1.35rem]">
            <img
              src={story.coverUrl}
              alt=""
              className="aspect-16/10 w-full object-cover object-center"
            />
          </div>
        </div>
      ) : null}
      {story.excerpt ? (
        <p className="text-base leading-relaxed text-(--pub-grey) sm:text-lg">
          {story.excerpt}
        </p>
      ) : null}
      <div className="space-y-5 text-[15px] leading-[1.75] text-(--pub-ink)/90 sm:space-y-6 sm:text-base sm:leading-8">
        {paragraphs.map((paragraph, index) => (
          <EmphasizedParagraph
            key={`${index}-${paragraph.slice(0, 24)}`}
            text={paragraph}
          />
        ))}
      </div>
    </article>
  );
}
