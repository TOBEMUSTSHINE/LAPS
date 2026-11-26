import { useMemo, useState } from "react";
import { Link } from "react-router";
import {
  BookOpen,
  BookOpenCheck,
  ChevronRight,
  CircleHelp,
  FileText,
  GraduationCap,
  Lightbulb,
  ListTree,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { DashCard, DashPage } from "@/components/dashboard/shell";
import { cn } from "@/lib/utils";
import type { AiTopicLessonPayload } from "@/types";

type SectionId =
  | "overview"
  | "subtopics"
  | "explanations"
  | "insights"
  | "further"
  | "exam"
  | "check";

const sections: Array<{ id: SectionId; label: string; icon: LucideIcon }> =
  [
    { id: "overview", label: "Overview", icon: BookOpen },
    { id: "subtopics", label: "Subtopics", icon: ListTree },
    { id: "explanations", label: "Explanations", icon: BookOpenCheck },
    { id: "insights", label: "Key insights", icon: Lightbulb },
    { id: "further", label: "Further learning", icon: GraduationCap },
    { id: "exam", label: "Exam intelligence", icon: CircleHelp },
    { id: "check", label: "Knowledge check", icon: BookOpenCheck },
  ];

export default function TopicLearningView({
  payload,
  basePath,
  packHref,
  onMarkComplete,
  markPending,
  showMarkComplete = true,
}: {
  payload: AiTopicLessonPayload;
  /** e.g. `/app/ai-study` or `/laps-ai-study` */
  basePath: string;
  /** Detail/list route for breadcrumb “pack” link */
  packHref?: string;
  onMarkComplete?: () => void;
  markPending?: boolean;
  showMarkComplete?: boolean;
}) {
  const [active, setActive] = useState<SectionId>("overview");
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const [selected, setSelected] = useState<Record<string, number | string>>({});

  const lesson = payload.lesson;
  const material = payload.material;
  const materialId = material._id;
  const topicId = lesson.topicId;
  const materialHref = packHref ?? `${basePath}/${materialId}`;

  const relatedTitles = useMemo(() => {
    return lesson.furtherLearning.relatedTopicIds
      .map((relatedId) => material.topics.find((topic) => topic.id === relatedId))
      .filter(Boolean);
  }, [lesson, material]);

  const sourcePages =
    lesson.sourcePages?.length
      ? lesson.sourcePages
      : payload.outline?.sourcePages || [];

  const pagesHref = `${basePath}/${materialId}/pages?topic=${encodeURIComponent(topicId)}${
    sourcePages[0] ? `&page=${sourcePages[0]}` : ""
  }`;

  if (lesson.status !== "ready") {
    return (
      <DashPage className="max-w-3xl">
        <DashCard>
          <h1 className="text-xl font-semibold">{lesson.topicTitle}</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {lesson.status === "failed"
              ? `Lesson generation failed${lesson.error ? `: ${lesson.error}` : "."}`
              : "This topic lesson is still being prepared. Check back shortly."}
          </p>
          <Link
            to={materialHref}
            className="mt-4 inline-block text-sm font-medium text-primary"
          >
            Back to pack
          </Link>
        </DashCard>
      </DashPage>
    );
  }

  return (
    <DashPage className="max-w-5xl gap-4">
      <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
        <Link to={basePath} className="font-medium text-primary">
          AI Study
        </Link>
        <ChevronRight className="size-3.5" />
        <Link to={materialHref} className="font-medium text-primary">
          {material.title}
        </Link>
        <ChevronRight className="size-3.5" />
        <span className="text-foreground">{lesson.topicTitle}</span>
      </div>

      <DashCard className="overflow-hidden border-none bg-linear-to-br from-[#012360] via-[#0d357d] to-[#1a4a8a] p-0 text-white">
        <div className="space-y-3 p-5 sm:p-6">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/65">
            Topic learning interface
            {material.academicLevel ? ` · ${material.academicLevel}` : ""}
            {material.subject ? ` · ${material.subject}` : ""}
          </p>
          <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
            {lesson.topicTitle}
          </h1>
          <p className="max-w-3xl text-sm leading-relaxed text-white/80">
            {lesson.overview.introduction ||
              lesson.overview.whatItCovers ||
              "Structured teaching content generated from your uploaded material."}
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            {sourcePages.length ? (
              <Link
                to={pagesHref}
                className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold hover:bg-white/25"
              >
                <FileText className="size-3.5" />
                Source pages {sourcePages.join(", ")}
              </Link>
            ) : null}
            {material.fileUrl ? (
              <a
                href={material.fileUrl}
                target="_blank"
                rel="noreferrer"
                className="rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold hover:bg-white/25"
              >
                Original file
              </a>
            ) : null}
            {showMarkComplete && onMarkComplete ? (
              <Button
                size="sm"
                className="rounded-full bg-[#e8a317] text-[#012360] hover:bg-[#d4920f]"
                onClick={onMarkComplete}
                disabled={markPending}
              >
                Mark topic complete
              </Button>
            ) : null}
          </div>
        </div>
      </DashCard>

      {lesson.sourceGaps?.length ? (
        <DashCard className="border-amber-200 bg-amber-50/60">
          <p className="text-xs font-bold uppercase tracking-wide text-amber-900">
            Source limitations
          </p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-amber-900/80">
            {lesson.sourceGaps.map((gap) => (
              <li key={gap}>{gap}</li>
            ))}
          </ul>
        </DashCard>
      ) : null}

      <div className="flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] scrollbar-none [&::-webkit-scrollbar]:hidden">
        {sections.map((section) => (
          <button
            key={section.id}
            type="button"
            onClick={() => setActive(section.id)}
            className={cn(
              "inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold transition",
              active === section.id
                ? "bg-[#012360] text-white"
                : "bg-muted text-muted-foreground hover:bg-muted/80",
            )}
          >
            <section.icon className="size-3.5" />
            {section.label}
          </button>
        ))}
      </div>

      {active === "overview" ? (
        <div className="grid gap-3 md:grid-cols-2">
          {[
            { title: "What this covers", body: lesson.overview.whatItCovers },
            { title: "Why it matters", body: lesson.overview.whyItMatters },
            {
              title: "Course relevance",
              body: lesson.overview.courseRelevance,
            },
            { title: "Introduction", body: lesson.overview.introduction },
          ].map((card) => (
            <DashCard key={card.title}>
              <h2 className="text-sm font-semibold">{card.title}</h2>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
                {card.body || "—"}
              </p>
            </DashCard>
          ))}
        </div>
      ) : null}

      {active === "subtopics" ? (
        <div className="space-y-3">
          {lesson.subtopics.length === 0 ? (
            <DashCard>
              <p className="text-sm text-muted-foreground">
                No subtopics were generated for this topic.
              </p>
            </DashCard>
          ) : (
            lesson.subtopics
              .slice()
              .sort((a, b) => a.order - b.order)
              .map((subtopic, index) => (
                <DashCard key={subtopic.id || subtopic.title}>
                  <div className="mb-2 flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-[#012360]/10 px-2 py-0.5 text-[10px] font-bold text-[#012360]">
                      {index + 1}
                    </span>
                    <h2 className="text-base font-semibold">{subtopic.title}</h2>
                    {!subtopic.grounded ? (
                      <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                        Bridging note
                      </span>
                    ) : (
                      <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                        From source
                      </span>
                    )}
                  </div>
                  <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
                    {subtopic.explanation}
                  </p>
                  {subtopic.sourcePages?.length ? (
                    <Link
                      to={`${basePath}/${materialId}/pages?topic=${encodeURIComponent(topicId)}&page=${subtopic.sourcePages[0]}`}
                      className="mt-3 inline-flex text-xs font-semibold text-primary"
                    >
                      Open pages {subtopic.sourcePages.join(", ")}
                    </Link>
                  ) : null}
                </DashCard>
              ))
          )}
        </div>
      ) : null}

      {active === "explanations" ? (
        <div className="space-y-3">
          <DashCard>
            <h2 className="text-sm font-semibold">Progressive explanation</h2>
            <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
              {lesson.explanations.progressiveBody || "—"}
            </p>
          </DashCard>
          {lesson.explanations.terminology?.length ? (
            <DashCard>
              <h2 className="mb-3 text-sm font-semibold">Terminology</h2>
              <div className="space-y-3">
                {lesson.explanations.terminology.map((item) => (
                  <div key={item.term} className="rounded-2xl bg-muted/50 p-3">
                    <p className="text-sm font-semibold">{item.term}</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {item.definition}
                    </p>
                  </div>
                ))}
              </div>
            </DashCard>
          ) : null}
        </div>
      ) : null}

      {active === "insights" ? (
        <div className="grid gap-3 md:grid-cols-2">
          {(
            [
              ["Critical concepts", lesson.keyInsights.criticalConcepts],
              ["Important definitions", lesson.keyInsights.definitions],
              ["Relationships", lesson.keyInsights.relationships],
              ["Common confusions", lesson.keyInsights.commonConfusions],
            ] as const
          ).map(([title, items]) => (
            <DashCard key={title}>
              <h2 className="text-sm font-semibold">{title}</h2>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                {items.length ? (
                  items.map((item) => <li key={item}>{item}</li>)
                ) : (
                  <li>None listed</li>
                )}
              </ul>
            </DashCard>
          ))}
        </div>
      ) : null}

      {active === "further" ? (
        <div className="space-y-3">
          <DashCard>
            <h2 className="text-sm font-semibold">Prerequisites</h2>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
              {lesson.furtherLearning.prerequisites.length ? (
                lesson.furtherLearning.prerequisites.map((item) => (
                  <li key={item}>{item}</li>
                ))
              ) : (
                <li>No prerequisites listed</li>
              )}
            </ul>
          </DashCard>
          <DashCard>
            <h2 className="text-sm font-semibold">Related topics in this pack</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {relatedTitles.length ? (
                relatedTitles.map((topic) =>
                  topic?.id ? (
                    <Link
                      key={topic.id}
                      to={`${basePath}/${materialId}/topics/${topic.id}`}
                      className="rounded-full bg-[#012360]/10 px-3 py-1.5 text-xs font-semibold text-[#012360]"
                    >
                      {topic.title}
                    </Link>
                  ) : null,
                )
              ) : (
                <p className="text-sm text-muted-foreground">
                  No related topics linked
                </p>
              )}
            </div>
          </DashCard>
          <DashCard>
            <h2 className="text-sm font-semibold">Library recommendations</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Only resources verified in the LAPS library catalogue.
            </p>
            <div className="mt-3 space-y-2">
              {lesson.furtherLearning.librarySuggestions.length ? (
                lesson.furtherLearning.librarySuggestions.map((item) => (
                  <div
                    key={`${item.resourceId}-${item.title}`}
                    className="rounded-2xl border p-3"
                  >
                    <p className="text-sm font-semibold">{item.title}</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {item.reason}
                    </p>
                    {item.resourceId ? (
                      <Link
                        to={`/app/learning/${item.resourceId}`}
                        className="mt-2 inline-block text-xs font-semibold text-primary"
                      >
                        Open in library
                      </Link>
                    ) : null}
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">
                  No matching library items yet.
                </p>
              )}
            </div>
          </DashCard>
        </div>
      ) : null}

      {active === "exam" ? (
        <div className="space-y-3">
          <DashCard className="border-amber-200 bg-amber-50/50">
            <p className="text-sm text-amber-950">
              {lesson.examIntelligence.disclaimer}
            </p>
          </DashCard>
          <div className="grid gap-3 md:grid-cols-2">
            <DashCard>
              <h2 className="text-sm font-semibold">Likely formats</h2>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                {lesson.examIntelligence.likelyFormats.length ? (
                  lesson.examIntelligence.likelyFormats.map((item) => (
                    <li key={item}>{item}</li>
                  ))
                ) : (
                  <li>No formats listed</li>
                )}
              </ul>
            </DashCard>
            <DashCard>
              <h2 className="text-sm font-semibold">Answering approaches</h2>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                {lesson.examIntelligence.answeringApproaches.length ? (
                  lesson.examIntelligence.answeringApproaches.map((item) => (
                    <li key={item}>{item}</li>
                  ))
                ) : (
                  <li>No approaches listed</li>
                )}
              </ul>
            </DashCard>
          </div>
          {lesson.examIntelligence.observedPatterns.length ||
          lesson.examIntelligence.conceptsHistoricallyExamined.length ? (
            <div className="grid gap-3 md:grid-cols-2">
              <DashCard>
                <h2 className="text-sm font-semibold">
                  Observed past-question patterns
                </h2>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  Derived from the LCAPS question bank only.
                </p>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                  {lesson.examIntelligence.observedPatterns.length ? (
                    lesson.examIntelligence.observedPatterns.map((item) => (
                      <li key={item}>{item}</li>
                    ))
                  ) : (
                    <li>No pattern notes from bank matches</li>
                  )}
                </ul>
              </DashCard>
              <DashCard>
                <h2 className="text-sm font-semibold">
                  Concepts historically examined
                </h2>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                  {lesson.examIntelligence.conceptsHistoricallyExamined
                    .length ? (
                    lesson.examIntelligence.conceptsHistoricallyExamined.map(
                      (item) => <li key={item}>{item}</li>,
                    )
                  ) : (
                    <li>No bank-linked concepts yet</li>
                  )}
                </ul>
              </DashCard>
            </div>
          ) : (
            <DashCard>
              <p className="text-sm text-muted-foreground">
                No verified historical past-question patterns are linked to this
                topic yet. Practice items below are AI-generated study aids.
              </p>
            </DashCard>
          )}
          <DashCard>
            <h2 className="mb-1 text-sm font-semibold">
              AI-generated practice (not past papers)
            </h2>
            <div className="mt-3 space-y-4">
              {lesson.examIntelligence.practice.mcqs.map((item, index) => (
                <div key={`mcq-${index}`} className="rounded-2xl bg-muted/40 p-3">
                  <p className="text-sm font-medium">
                    MCQ {index + 1}. {item.prompt}
                  </p>
                  <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
                    {item.options.map((option, optionIndex) => (
                      <li key={option}>
                        {String.fromCharCode(65 + optionIndex)}. {option}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-2 text-xs text-muted-foreground">
                    Model answer:{" "}
                    {String.fromCharCode(65 + (item.correctIndex || 0))} —{" "}
                    {item.explanation}
                  </p>
                </div>
              ))}
              {lesson.examIntelligence.practice.shortAnswer.map((item, index) => (
                <div key={`sa-${index}`} className="rounded-2xl bg-muted/40 p-3">
                  <p className="text-sm font-medium">
                    Short answer {index + 1}. {item.prompt}
                  </p>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {item.modelAnswer}
                  </p>
                </div>
              ))}
              {lesson.examIntelligence.practice.essay.map((item, index) => (
                <div key={`essay-${index}`} className="rounded-2xl bg-muted/40 p-3">
                  <p className="text-sm font-medium">
                    Essay {index + 1}. {item.prompt}
                  </p>
                  {item.outline?.length ? (
                    <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                      {item.outline.map((point) => (
                        <li key={point}>{point}</li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              ))}
            </div>
          </DashCard>
        </div>
      ) : null}

      {active === "check" ? (
        <div className="space-y-3">
          {lesson.knowledgeCheck.questions.length === 0 ? (
            <DashCard>
              <p className="text-sm text-muted-foreground">
                No knowledge-check questions for this topic yet.
              </p>
            </DashCard>
          ) : (
            lesson.knowledgeCheck.questions.map((question, index) => {
              const open = Boolean(revealed[question.id]);
              return (
                <DashCard key={question.id}>
                  <div className="mb-2 flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
                      Q{index + 1} · {question.skill}
                    </span>
                  </div>
                  <p className="text-sm font-medium">{question.prompt}</p>
                  {question.options?.length ? (
                    <div className="mt-3 space-y-2">
                      {question.options.map((option, optionIndex) => (
                        <button
                          key={option}
                          type="button"
                          className={cn(
                            "flex w-full rounded-xl border px-3 py-2 text-left text-sm transition",
                            selected[question.id] === optionIndex
                              ? "border-[#012360] bg-[#012360]/5"
                              : "hover:bg-muted/50",
                          )}
                          onClick={() =>
                            setSelected((current) => ({
                              ...current,
                              [question.id]: optionIndex,
                            }))
                          }
                        >
                          {String.fromCharCode(65 + optionIndex)}. {option}
                        </button>
                      ))}
                    </div>
                  ) : null}
                  <Button
                    size="sm"
                    variant="outline"
                    className="mt-3 rounded-full"
                    onClick={() =>
                      setRevealed((current) => ({
                        ...current,
                        [question.id]: true,
                      }))
                    }
                  >
                    {open ? "Answer shown" : "Check answer"}
                  </Button>
                  {open ? (
                    <div className="mt-3 rounded-2xl bg-emerald-50 p-3 text-sm text-emerald-950">
                      <p className="font-semibold">
                        Answer: {question.answer || "See explanation"}
                      </p>
                      <p className="mt-1 text-emerald-900/80">
                        {question.explanation}
                      </p>
                    </div>
                  ) : null}
                </DashCard>
              );
            })
          )}
        </div>
      ) : null}
    </DashPage>
  );
}
