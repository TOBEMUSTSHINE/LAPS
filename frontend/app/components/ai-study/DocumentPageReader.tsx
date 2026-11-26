import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getAiStudy, getAiStudyPages } from "@/lib/api";
import { queryError } from "@/components/laps/format";
import { DashCard, DashPage } from "@/components/dashboard/shell";
import { cn } from "@/lib/utils";

export default function DocumentPageReader({
  materialId,
  basePath,
  packHref,
}: {
  materialId: string;
  basePath: string;
  /** Fallback when no topic is focused (admin list vs student pack detail) */
  packHref?: string;
}) {
  const [params] = useSearchParams();
  const topicId = params.get("topic") || "";
  const requestedPage = Number(params.get("page") || "0");

  const material = useQuery({
    queryKey: ["ai-study", materialId],
    queryFn: () => getAiStudy(materialId),
    enabled: Boolean(materialId),
  });
  const pages = useQuery({
    queryKey: ["ai-study", "pages", materialId],
    queryFn: () => getAiStudyPages(materialId),
    enabled: Boolean(materialId),
  });

  const ordered = useMemo(
    () => [...(pages.data ?? [])].sort((a, b) => a.pageNumber - b.pageNumber),
    [pages.data],
  );

  const topic = material.data?.topics.find((item) => item.id === topicId);
  const focusPages = topic?.sourcePages?.length
    ? new Set(topic.sourcePages)
    : null;

  const initialIndex = useMemo(() => {
    if (!ordered.length) return 0;
    if (requestedPage > 0) {
      const hit = ordered.findIndex((page) => page.pageNumber === requestedPage);
      if (hit >= 0) return hit;
    }
    if (focusPages) {
      const hit = ordered.findIndex((page) => focusPages.has(page.pageNumber));
      if (hit >= 0) return hit;
    }
    return 0;
  }, [ordered, requestedPage, focusPages]);

  const [index, setIndex] = useState(initialIndex);
  useEffect(() => {
    setIndex(initialIndex);
  }, [initialIndex]);

  if (material.isLoading || pages.isLoading) {
    return <p className="text-sm text-muted-foreground">Loading pages…</p>;
  }
  if (material.isError) {
    return (
      <p className="text-sm text-destructive">{queryError(material.error)}</p>
    );
  }
  if (pages.isError) {
    return <p className="text-sm text-destructive">{queryError(pages.error)}</p>;
  }

  const pack = material.data!;
  const current = ordered[index];

  return (
    <DashPage className="max-w-5xl gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <Link
            to={
              topicId
                ? `${basePath}/${materialId}/topics/${topicId}`
                : packHref || `${basePath}/${materialId}`
            }
            className="text-sm font-medium text-primary"
          >
            {topicId ? "Back to topic lesson" : "Back to pack"}
          </Link>
          <h1 className="text-xl font-semibold tracking-tight">{pack.title}</h1>
          <p className="text-sm text-muted-foreground">
            Original extracted pages
            {topic ? ` · focused on “${topic.title}”` : ""}
          </p>
        </div>
        {pack.fileUrl ? (
          <Button asChild variant="outline" className="rounded-full">
            <a href={pack.fileUrl} target="_blank" rel="noreferrer">
              <FileText className="size-4" />
              Open source file
            </a>
          </Button>
        ) : null}
      </div>

      {ordered.length === 0 ? (
        <DashCard>
          <p className="py-6 text-center text-sm text-muted-foreground">
            No extracted pages are available for this material yet.
          </p>
        </DashCard>
      ) : (
        <div className="grid gap-4 lg:grid-cols-[11rem_minmax(0,1fr)]">
          <DashCard className="max-h-[70vh] overflow-y-auto p-3">
            <p className="mb-2 px-1 text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
              Pages
            </p>
            <div className="space-y-1">
              {ordered.map((page, pageIndex) => {
                const focused = focusPages?.has(page.pageNumber);
                return (
                  <button
                    key={page._id}
                    type="button"
                    onClick={() => setIndex(pageIndex)}
                    className={cn(
                      "flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left text-xs font-semibold transition",
                      pageIndex === index
                        ? "bg-[#012360] text-white"
                        : focused
                          ? "bg-[#012360]/10 text-[#012360]"
                          : "hover:bg-muted",
                    )}
                  >
                    <span>Page {page.pageNumber}</span>
                    {focused ? (
                      <span
                        className={cn(
                          "rounded-full px-1.5 py-0.5 text-[9px] font-bold",
                          pageIndex === index
                            ? "bg-white/20 text-white"
                            : "bg-[#e8a317]/25 text-[#7a5308]",
                        )}
                      >
                        Topic
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </DashCard>

          <DashCard className="min-h-112">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-semibold">
                  Page {current?.pageNumber}
                </h2>
                {current?.headings?.length ? (
                  <p className="mt-1 text-xs text-muted-foreground">
                    {current.headings.slice(0, 4).join(" · ")}
                  </p>
                ) : null}
              </div>
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  className="rounded-full"
                  disabled={index <= 0}
                  onClick={() => setIndex((value) => Math.max(0, value - 1))}
                >
                  <ChevronLeft className="size-4" />
                  Prev
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="rounded-full"
                  disabled={index >= ordered.length - 1}
                  onClick={() =>
                    setIndex((value) =>
                      Math.min(ordered.length - 1, value + 1),
                    )
                  }
                >
                  Next
                  <ChevronRight className="size-4" />
                </Button>
              </div>
            </div>
            <div className="rounded-[1.25rem] bg-muted/40 p-4 sm:p-5">
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground/90">
                {current?.text?.trim() ||
                  "No extractable text was stored for this page."}
              </p>
            </div>
          </DashCard>
        </div>
      )}
    </DashPage>
  );
}
