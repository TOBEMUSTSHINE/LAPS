import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Plus, Radio, Trash2, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  createCompetition,
  deleteCompetition,
  listCompetitions,
  listQuizQuestions,
  updateCompetition,
} from "@/lib/api";
import { ACADEMIC_LEVELS, formatWhen, queryError } from "@/components/laps/format";
import type { QuizCompetition, QuizStage } from "@/types";

function blankStage(type: QuizStage["type"] = "qualifier"): Partial<QuizStage> {
  return {
    name: type === "live" ? "Live Final" : "Online Qualifier",
    type,
    order: 0,
    status: "draft",
    durationMinutes: type === "live" ? 90 : 45,
    maxAttempts: 1,
    questionIds: [],
    randomizeQuestions: true,
    randomizeOptions: true,
    showResults: "immediate",
    qualification: { minPercent: 60 },
    negativeMarking: false,
    answeringDurationSec: 30,
    proctoring: {
      enabled: type === "qualifier",
      requireWebcam: true,
      maxViolations: 1,
      disqualifyOnLeave: true,
      blockCopyPaste: true,
      requireFullscreen: true,
    },
  };
}

export default function CompetitionsPanel({
  onOpenLive,
}: {
  onOpenLive: (competition: QuizCompetition, stageId: string) => void;
}) {
  const client = useQueryClient();
  const competitions = useQuery({
    queryKey: ["quiz-competitions"],
    queryFn: () => listCompetitions(),
  });
  const bank = useQuery({
    queryKey: ["quiz-questions", "picker"],
    queryFn: () => listQuizQuestions(),
  });

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [mode, setMode] = useState<"qualifier" | "live" | "hybrid">("hybrid");
  const [levels, setLevels] = useState<string[]>([...ACADEMIC_LEVELS]);
  const [editing, setEditing] = useState<QuizCompetition | null>(null);
  const [stageDraft, setStageDraft] = useState<Partial<QuizStage>>(blankStage());
  const [justCreatedId, setJustCreatedId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<QuizCompetition | null>(null);

  const refresh = () => client.invalidateQueries({ queryKey: ["quiz-competitions"] });

  const create = useMutation({
    mutationFn: () =>
      createCompetition({
        title,
        description,
        mode,
        status: "draft",
        registrationOpen: false,
        eligibility: { levels, departments: [], requireDues: false },
        stages: [
          blankStage("qualifier") as any,
          ...(mode !== "qualifier" ? [blankStage("live") as any] : []),
        ],
      }),
    onSuccess: (created) => {
      toast.success("Competition created");
      setTitle("");
      setDescription("");
      setEditing(created);
      setStageDraft(blankStage());
      setJustCreatedId(created._id);
      window.setTimeout(() => setJustCreatedId(null), 1200);
      void client.invalidateQueries({ queryKey: ["quiz-competitions"] });
    },
    onError: (error) => toast.error(queryError(error)),
  });

  const save = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: Partial<QuizCompetition>;
    }) => updateCompetition(id, payload),
    onSuccess: (data, variables) => {
      const openedRegistration =
        variables.payload.registrationOpen === true ||
        variables.payload.status === "registration";
      toast.success(
        openedRegistration ? "Registration opened for students" : "Competition saved",
      );
      setEditing(data);
      refresh();
    },
    onError: (error) => toast.error(queryError(error)),
  });

  const patchCompetition = (
    id: string,
    payload: Partial<QuizCompetition>,
  ) => save.mutate({ id, payload });

  const remove = useMutation({
    mutationFn: deleteCompetition,
    onSuccess: () => {
      toast.success("Competition deleted");
      setDeleteTarget(null);
      setEditing(null);
      refresh();
    },
    onError: (error) => toast.error(queryError(error)),
  });

  const rows = useMemo(() => competitions.data ?? [], [competitions.data]);
  const questions = bank.data ?? [];

  const upsertStage = () => {
    if (!editing) return;
    const stages = [...editing.stages];
    const existingIndex = stageDraft._id
      ? stages.findIndex((stage) => stage._id === stageDraft._id)
      : -1;
    const type = stageDraft.type || "qualifier";
    const defaults = blankStage(type);
    const durationRaw = Number(stageDraft.durationMinutes);
    const attemptsRaw = Number(stageDraft.maxAttempts);
    const minPercentRaw = Number(stageDraft.qualification?.minPercent);
    const next = {
      ...defaults,
      ...stageDraft,
      type,
      durationMinutes:
        Number.isFinite(durationRaw) && durationRaw > 0
          ? durationRaw
          : defaults.durationMinutes,
      maxAttempts:
        Number.isFinite(attemptsRaw) && attemptsRaw > 0
          ? Math.floor(attemptsRaw)
          : defaults.maxAttempts,
      qualification: {
        ...(defaults.qualification || {}),
        ...(stageDraft.qualification || {}),
        minPercent:
          Number.isFinite(minPercentRaw) && minPercentRaw >= 0
            ? minPercentRaw
            : defaults.qualification?.minPercent ?? 60,
      },
      order: existingIndex >= 0 ? stages[existingIndex].order : stages.length,
    } as QuizStage;
    if (existingIndex >= 0) stages[existingIndex] = next;
    else stages.push(next);
    patchCompetition(editing._id, { stages });
    setStageDraft(blankStage());
  };

  const openRegistration = (competition: QuizCompetition) => {
    patchCompetition(competition._id, {
      status: "registration",
      registrationOpen: true,
    });
  };

  const listRows = useMemo(() => {
    if (!editing || rows.some((row) => row._id === editing._id)) return rows;
    return [editing, ...rows];
  }, [editing, rows]);

  const registrationLive =
    !!editing &&
    editing.registrationOpen &&
    ["registration", "active"].includes(editing.status);

  return (
    <div className="quiz-comp">
      <section className="quiz-comp-create">
        <div className="quiz-comp-create-row">
          <Input
            className="quiz-comp-title-input"
            placeholder="New competition title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && title.trim() && !create.isPending) {
                create.mutate();
              }
            }}
          />
          <select
            className="quiz-comp-select"
            value={mode}
            onChange={(event) => setMode(event.target.value as typeof mode)}
          >
            <option value="qualifier">Qualifier only</option>
            <option value="live">Live only</option>
            <option value="hybrid">Hybrid</option>
          </select>
          <button
            type="button"
            className="quiz-cta quiz-comp-create-btn"
            disabled={!title.trim() || create.isPending}
            onClick={() => create.mutate()}
          >
            <Plus className="size-3.5" />
            {create.isPending ? "Creating…" : "Create"}
          </button>
        </div>
        <div className="quiz-comp-create-meta">
          <Input
            placeholder="Short description (optional)"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />
          <div className="quiz-comp-levels">
            {ACADEMIC_LEVELS.map((level) => {
              const on = levels.includes(level);
              return (
                <button
                  key={level}
                  type="button"
                  className="quiz-comp-level"
                  data-on={on}
                  onClick={() =>
                    setLevels((prev) =>
                      on
                        ? prev.filter((item) => item !== level)
                        : [...prev, level],
                    )
                  }
                >
                  {level.replace(" Level", "")}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section className="quiz-comp-strip" aria-label="Competitions">
        {listRows.length === 0 ? (
          <p className="quiz-comp-empty">
            No competitions yet — create one above and it will appear here.
          </p>
        ) : (
          listRows.map((competition) => {
            const live =
              competition.registrationOpen &&
              ["registration", "active"].includes(competition.status);
            return (
              <div
                key={competition._id}
                className={`quiz-comp-chip ${
                  editing?._id === competition._id ? "is-active" : ""
                } ${justCreatedId === competition._id ? "is-new" : ""}`}
              >
                <button
                  type="button"
                  className="quiz-comp-chip-main"
                  onClick={() => {
                    setEditing(competition);
                    setStageDraft(blankStage());
                  }}
                >
                  <span className="quiz-comp-chip-icon">
                    <Trophy className="size-3.5" />
                  </span>
                  <span className="quiz-comp-chip-copy">
                    <strong>{competition.title}</strong>
                    <small>
                      {competition.status}
                      {live ? " · open" : ""} · {competition.mode}
                    </small>
                  </span>
                </button>
                <button
                  type="button"
                  className="quiz-comp-chip-delete"
                  aria-label={`Delete ${competition.title}`}
                  title="Delete competition"
                  onClick={(event) => {
                    event.stopPropagation();
                    setDeleteTarget(competition);
                  }}
                >
                  <Trash2 className="size-3.5" />
                </button>
              </div>
            );
          })
        )}
      </section>

      {editing ? (
        <section className="quiz-comp-workspace">
          <header className="quiz-comp-workspace-head">
            <div className="min-w-0">
              <h3>{editing.title}</h3>
              <p>
                Updated {formatWhen(editing.updatedAt)} ·{" "}
                <strong>{editing.status}</strong>
                {editing.registrationOpen ? " · registration open" : ""}
              </p>
            </div>
            <div className="quiz-comp-workspace-actions">
              {!registrationLive ? (
                <button
                  type="button"
                  className="quiz-cta"
                  disabled={save.isPending}
                  onClick={() => openRegistration(editing)}
                >
                  Open registration
                </button>
              ) : (
                <button
                  type="button"
                  className="quiz-chip"
                  disabled={save.isPending}
                  onClick={() =>
                    patchCompetition(editing._id, { registrationOpen: false })
                  }
                >
                  Close registration
                </button>
              )}
              <button
                type="button"
                className="quiz-chip"
                disabled={save.isPending}
                onClick={() =>
                  patchCompetition(editing._id, { status: "active" })
                }
              >
                Set active
              </button>
              <button
                type="button"
                className="quiz-chip quiz-comp-danger"
                onClick={() => setDeleteTarget(editing)}
              >
                <Trash2 className="size-3.5" />
                Delete
              </button>
            </div>
          </header>

          <div className="quiz-comp-fields">
            <label className="quiz-comp-field">
              <span>Description</span>
              <Textarea
                value={editing.description || ""}
                onChange={(event) =>
                  setEditing({ ...editing, description: event.target.value })
                }
                onBlur={() =>
                  patchCompetition(editing._id, {
                    description: editing.description || "",
                  })
                }
                rows={3}
              />
            </label>
            <label className="quiz-comp-field">
              <span>Instructions</span>
              <Textarea
                placeholder="Shown to students before they start"
                value={editing.instructions || ""}
                onChange={(event) =>
                  setEditing({ ...editing, instructions: event.target.value })
                }
                onBlur={() =>
                  patchCompetition(editing._id, {
                    instructions: editing.instructions || "",
                  })
                }
                rows={3}
              />
            </label>
            <label className="quiz-comp-field">
              <span>Rules</span>
              <Textarea
                placeholder="Competition rules"
                value={editing.rules || ""}
                onChange={(event) =>
                  setEditing({ ...editing, rules: event.target.value })
                }
                onBlur={() =>
                  patchCompetition(editing._id, { rules: editing.rules || "" })
                }
                rows={3}
              />
            </label>
          </div>

          <div className="quiz-comp-stages">
            <div className="quiz-comp-stages-head">
              <h4>Stages</h4>
              <p>{editing.stages.length} configured</p>
            </div>
            <div className="quiz-comp-stage-list">
              {editing.stages.map((stage) => (
                <article key={stage._id} className="quiz-comp-stage">
                  <div className="min-w-0">
                    <p className="quiz-comp-stage-title">
                      {stage.name}
                      <span>{stage.type}</span>
                    </p>
                    <p className="quiz-comp-stage-meta">
                      {stage.status} ·{" "}
                      {stage.questionIds?.length || stage.questionCount || 0}{" "}
                      questions · {stage.durationMinutes} min
                    </p>
                  </div>
                  <div className="quiz-comp-stage-actions">
                    <button
                      type="button"
                      className="quiz-chip"
                      onClick={() => setStageDraft(stage)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="quiz-chip"
                      onClick={() =>
                        patchCompetition(editing._id, {
                          stages: editing.stages.map((item) =>
                            item._id === stage._id
                              ? { ...item, status: "open" }
                              : item,
                          ),
                        })
                      }
                    >
                      Open stage
                    </button>
                    {stage.type === "live" && (
                      <button
                        type="button"
                        className="quiz-cta"
                        onClick={() => onOpenLive(editing, stage._id)}
                      >
                        <Radio className="size-3.5" />
                        Live
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>

          <div className="quiz-comp-composer">
            <h4>{stageDraft._id ? "Edit stage" : "Add / configure stage"}</h4>
            <Input
              placeholder="Stage name"
              value={stageDraft.name || ""}
              onChange={(event) =>
                setStageDraft((prev) => ({ ...prev, name: event.target.value }))
              }
            />
            <div className="quiz-comp-composer-grid">
              <select
                className="quiz-comp-select"
                value={stageDraft.type || "qualifier"}
                onChange={(event) =>
                  setStageDraft((prev) => ({
                    ...prev,
                    type: event.target.value as QuizStage["type"],
                  }))
                }
              >
                <option value="qualifier">Qualifier</option>
                <option value="live">Live</option>
                <option value="practice">Practice</option>
              </select>
              <Input
                type="number"
                min={1}
                inputMode="numeric"
                placeholder="Duration (min)"
                value={
                  stageDraft.durationMinutes === undefined ||
                  stageDraft.durationMinutes === null
                    ? ""
                    : stageDraft.durationMinutes
                }
                onChange={(event) => {
                  const raw = event.target.value;
                  setStageDraft((prev) => ({
                    ...prev,
                    durationMinutes: raw === "" ? undefined : Number(raw),
                  }));
                }}
              />
              <Input
                type="number"
                min={1}
                inputMode="numeric"
                placeholder="Max attempts"
                value={
                  stageDraft.maxAttempts === undefined ||
                  stageDraft.maxAttempts === null
                    ? ""
                    : stageDraft.maxAttempts
                }
                onChange={(event) => {
                  const raw = event.target.value;
                  setStageDraft((prev) => ({
                    ...prev,
                    maxAttempts: raw === "" ? undefined : Number(raw),
                  }));
                }}
              />
              <Input
                type="number"
                min={0}
                max={100}
                inputMode="numeric"
                placeholder="Qualify min %"
                value={
                  stageDraft.qualification?.minPercent === undefined ||
                  stageDraft.qualification?.minPercent === null
                    ? ""
                    : stageDraft.qualification.minPercent
                }
                onChange={(event) => {
                  const raw = event.target.value;
                  setStageDraft((prev) => ({
                    ...prev,
                    qualification: {
                      ...(prev.qualification || {}),
                      minPercent: raw === "" ? undefined : Number(raw),
                    },
                  }));
                }}
              />
            </div>
            <div className="quiz-comp-questions">
              <p>Attach questions</p>
              <div className="quiz-comp-questions-list">
                {questions.map((question) => {
                  const selected = (stageDraft.questionIds || []).includes(
                    question._id,
                  );
                  return (
                    <label key={question._id} className="quiz-comp-question">
                      <Checkbox
                        checked={selected}
                        onCheckedChange={(value) =>
                          setStageDraft((prev) => {
                            const current = prev.questionIds || [];
                            return {
                              ...prev,
                              questionIds:
                                value === true
                                  ? [...current, question._id]
                                  : current.filter((id) => id !== question._id),
                            };
                          })
                        }
                      />
                      <span>{question.prompt}</span>
                    </label>
                  );
                })}
                {questions.length === 0 && (
                  <p className="text-xs text-muted-foreground">
                    No bank questions yet — add some in Question bank.
                  </p>
                )}
              </div>
            </div>
            <button type="button" className="quiz-cta" onClick={upsertStage}>
              {stageDraft._id ? "Save stage" : "Add stage"}
            </button>
          </div>
        </section>
      ) : (
        <section className="quiz-comp-workspace quiz-comp-workspace--empty">
          <Trophy className="size-8 text-slate-300" />
          <p>Create a competition or pick one from the strip above.</p>
        </section>
      )}

      <Dialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Delete competition?</DialogTitle>
            <DialogDescription>
              {deleteTarget
                ? `“${deleteTarget.title}” will be removed from the live board and student arena. This cannot be undone from the admin list.`
                : "This competition will be removed from the live board."}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-2">
            <Button
              type="button"
              variant="outline"
              className="rounded-full"
              disabled={remove.isPending}
              onClick={() => setDeleteTarget(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              className="rounded-full"
              disabled={!deleteTarget || remove.isPending}
              onClick={() => {
                if (deleteTarget) remove.mutate(deleteTarget._id);
              }}
            >
              {remove.isPending ? "Deleting…" : "Yes, delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
