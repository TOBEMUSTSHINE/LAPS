import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  BookOpenCheck,
  Pencil,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  createQuizQuestion,
  deleteQuizQuestion,
  importQuizQuestions,
  listQuizQuestions,
  updateQuizQuestion,
} from "@/lib/api";
import { ACADEMIC_LEVELS, queryError } from "@/components/laps/format";
import type { QuizBankQuestion } from "@/types";

const emptyForm = {
  prompt: "",
  options: ["", "", "", ""],
  correctIndex: 0,
  explanation: "",
  subject: "",
  academicLevel: "100 Level",
  difficulty: "medium" as QuizBankQuestion["difficulty"],
  marks: 1,
  negativeMarks: 0,
};

const DIFFICULTIES: QuizBankQuestion["difficulty"][] = [
  "easy",
  "medium",
  "hard",
];

export default function QuestionBankPanel() {
  const client = useQueryClient();
  const [q, setQ] = useState("");
  const [level, setLevel] = useState("all");
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState<QuizBankQuestion | null>(null);
  const [importText, setImportText] = useState("");
  const [showImport, setShowImport] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<QuizBankQuestion | null>(
    null,
  );

  const questions = useQuery({
    queryKey: ["quiz-questions", q, level],
    queryFn: () =>
      listQuizQuestions({
        q: q || undefined,
        academicLevel: level === "all" ? undefined : level,
      }),
  });

  const refresh = () => client.invalidateQueries({ queryKey: ["quiz-questions"] });

  const save = useMutation({
    mutationFn: async () => {
      const filled = form.options
        .map((text, index) => ({ text: text.trim(), index }))
        .filter((row) => row.text);
      if (filled.length < 2) throw new Error("Add at least two options");
      const correctIndex = filled.findIndex(
        (row) => row.index === form.correctIndex,
      );
      if (correctIndex < 0) {
        throw new Error("Mark a filled option as the correct answer");
      }
      const payload = {
        prompt: form.prompt.trim(),
        options: filled.map((row) => row.text),
        correctIndex,
        explanation: form.explanation,
        subject: form.subject,
        academicLevel: form.academicLevel,
        difficulty: form.difficulty,
        marks: form.marks,
        negativeMarks: form.negativeMarks,
      };
      if (editing) return updateQuizQuestion(editing._id, payload as any);
      return createQuizQuestion(payload);
    },
    onSuccess: () => {
      toast.success(editing ? "Question updated" : "Question added");
      setForm(emptyForm);
      setEditing(null);
      refresh();
    },
    onError: (error) => toast.error(queryError(error)),
  });

  const remove = useMutation({
    mutationFn: deleteQuizQuestion,
    onSuccess: (_data, questionId) => {
      toast.success("Question deleted");
      setDeleteTarget(null);
      setEditing((current) => {
        if (current?._id === questionId) {
          setForm(emptyForm);
          return null;
        }
        return current;
      });
      refresh();
    },
    onError: (error) => toast.error(queryError(error)),
  });

  const importRows = useMutation({
    mutationFn: async () => {
      const lines = importText
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean);
      const rows = lines.map((line) => {
        const parts = line.split("|").map((part) => part.trim());
        const [prompt, a, b, c, d, correct = "A", marks = "1", subject = ""] =
          parts;
        const options = [a, b, c, d].filter(Boolean);
        const correctIndex = Math.max(
          0,
          ["A", "B", "C", "D"].indexOf(correct.toUpperCase()),
        );
        return {
          prompt,
          options,
          correctIndex,
          marks: Number(marks) || 1,
          subject,
        };
      });
      return importQuizQuestions({ questions: rows });
    },
    onSuccess: (result) => {
      toast.success(`Imported ${result.created} questions`);
      setImportText("");
      setShowImport(false);
      refresh();
    },
    onError: (error) => toast.error(queryError(error)),
  });

  const rows = useMemo(() => questions.data ?? [], [questions.data]);

  const stats = useMemo(() => {
    const byDifficulty = { easy: 0, medium: 0, hard: 0 };
    for (const row of rows) {
      const key = (row.difficulty || "medium") as keyof typeof byDifficulty;
      if (key in byDifficulty) byDifficulty[key] += 1;
    }
    return { total: rows.length, ...byDifficulty };
  }, [rows]);

  const startEdit = (question: QuizBankQuestion) => {
    setEditing(question);
    setForm({
      prompt: question.prompt,
      options: [
        ...question.options.map((option) => option.text),
        "",
        "",
        "",
        "",
      ].slice(0, 4),
      correctIndex: Math.max(
        0,
        question.options.findIndex(
          (option) => option.key === question.correctOptionKey,
        ),
      ),
      explanation: question.explanation || "",
      subject: question.subject || "",
      academicLevel: question.academicLevel || "100 Level",
      difficulty: question.difficulty || "medium",
      marks: question.marks,
      negativeMarks: question.negativeMarks,
    });
  };

  const cancelEdit = () => {
    setEditing(null);
    setForm(emptyForm);
  };

  return (
    <div className="quiz-bank">
      <div className="quiz-bank-stats">
        <div className="quiz-bank-stat">
          <span className="quiz-bank-stat-icon">
            <BookOpenCheck className="size-4" strokeWidth={1.75} />
          </span>
          <div>
            <strong>{stats.total}</strong>
            <span>In bank</span>
          </div>
        </div>
        <div className="quiz-bank-stat-split" aria-hidden />
        {DIFFICULTIES.map((levelKey) => (
          <div key={levelKey} className="quiz-bank-stat quiz-bank-stat--compact">
            <strong>{stats[levelKey]}</strong>
            <span className={`quiz-bank-diff quiz-bank-diff--${levelKey}`}>
              {levelKey}
            </span>
          </div>
        ))}
        <div className="quiz-bank-stats-actions">
          <button
            type="button"
            className="quiz-chip"
            onClick={() => setShowImport((open) => !open)}
          >
            <Upload className="size-3.5" />
            Import
          </button>
          <button
            type="button"
            className="quiz-cta"
            onClick={() => {
              cancelEdit();
              document.getElementById("quiz-bank-editor")?.scrollIntoView({
                behavior: "smooth",
                block: "nearest",
              });
            }}
          >
            <Plus className="size-3.5" />
            New question
          </button>
        </div>
      </div>

      {showImport && (
        <div className="quiz-bank-import">
          <div className="mb-2 flex items-start justify-between gap-2">
            <div>
              <p className="text-sm font-semibold text-slate-900">Bulk import</p>
              <p className="text-xs text-slate-500">
                One per line: prompt|A|B|C|D|correct(A-D)|marks|subject
              </p>
            </div>
            <button
              type="button"
              className="quiz-bank-icon-btn"
              onClick={() => setShowImport(false)}
              aria-label="Close import"
            >
              <X className="size-4" />
            </button>
          </div>
          <textarea
            className="quiz-bank-textarea"
            rows={4}
            value={importText}
            onChange={(event) => setImportText(event.target.value)}
            placeholder="Anatomy of the femur?|Head|Neck|Shaft|All|D|1|Anatomy"
          />
          <button
            type="button"
            className="quiz-cta mt-3"
            disabled={!importText.trim() || importRows.isPending}
            onClick={() => importRows.mutate()}
          >
            Import rows
          </button>
        </div>
      )}

      <div className="quiz-bank-grid">
        <section className="quiz-bank-list-card">
          <div className="quiz-bank-toolbar">
            <label className="quiz-search quiz-bank-search">
              <Search className="size-4 text-slate-400" />
              <input
                value={q}
                onChange={(event) => setQ(event.target.value)}
                placeholder="Search prompts, subjects…"
              />
            </label>
            <select
              className="quiz-bank-select"
              value={level}
              onChange={(event) => setLevel(event.target.value)}
            >
              <option value="all">All levels</option>
              {ACADEMIC_LEVELS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div className="quiz-bank-list">
            {rows.map((question, index) => {
              const correct =
                question.options.find(
                  (option) => option.key === question.correctOptionKey,
                )?.text ?? "—";
              return (
                <article
                  key={question._id}
                  className="quiz-bank-row"
                  style={{ animationDelay: `${Math.min(index, 8) * 40}ms` }}
                >
                  <div className="quiz-bank-row-index" aria-hidden>
                    {String(index + 1).padStart(2, "0")}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="quiz-bank-prompt">{question.prompt}</p>
                    <div className="quiz-bank-meta">
                      <span
                        className={`quiz-bank-diff quiz-bank-diff--${question.difficulty || "medium"}`}
                      >
                        {question.difficulty || "medium"}
                      </span>
                      {[question.subject, question.academicLevel]
                        .filter(Boolean)
                        .map((item) => (
                          <span key={item}>{item}</span>
                        ))}
                      <span>
                        {question.marks} mark
                        {question.marks === 1 ? "" : "s"}
                      </span>
                    </div>
                    <p className="quiz-bank-answer">
                      Correct · {correct}
                    </p>
                  </div>
                  <div className="quiz-bank-row-actions">
                    <button
                      type="button"
                      className="quiz-bank-icon-btn"
                      onClick={() => startEdit(question)}
                      aria-label="Edit question"
                    >
                      <Pencil className="size-3.5" />
                    </button>
                    <button
                      type="button"
                      className="quiz-bank-icon-btn quiz-bank-icon-btn--danger"
                      onClick={() => setDeleteTarget(question)}
                      aria-label="Delete question"
                      title="Delete question"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                </article>
              );
            })}

            {questions.isLoading && (
              <p className="quiz-bank-empty">Loading bank…</p>
            )}
            {questions.isSuccess && rows.length === 0 && (
              <div className="quiz-bank-empty">
                <BookOpenCheck className="mx-auto mb-2 size-8 text-slate-300" />
                <p>No questions yet</p>
                <p className="text-xs text-slate-400">
                  Add your first item or import a batch.
                </p>
              </div>
            )}
          </div>
        </section>

        <section id="quiz-bank-editor" className="quiz-bank-editor">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div>
              <p className="text-sm font-semibold text-slate-900">
                {editing ? "Edit question" : "New question"}
              </p>
              <p className="text-xs text-slate-500">
                MCQ with one correct option
              </p>
            </div>
            {editing && (
              <button type="button" className="quiz-chip" onClick={cancelEdit}>
                <X className="size-3.5" />
                Cancel
              </button>
            )}
          </div>

          <label className="quiz-bank-field">
            <span>Prompt</span>
            <textarea
              className="quiz-bank-textarea"
              rows={3}
              placeholder="Write the question stem…"
              value={form.prompt}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, prompt: event.target.value }))
              }
            />
          </label>

          <div className="quiz-bank-field">
            <span>Answer options</span>
            <p className="quiz-bank-hint">
              Type each choice, then tap <strong>Mark correct</strong> on the
              right answer.
            </p>
            <div className="quiz-bank-options" role="radiogroup" aria-label="Correct answer">
              {form.options.map((option, index) => {
                const letter = String.fromCharCode(65 + index);
                const isCorrect = form.correctIndex === index;
                return (
                  <div
                    key={index}
                    className="quiz-bank-option"
                    data-correct={isCorrect}
                  >
                    <button
                      type="button"
                      className="quiz-bank-option-key"
                      data-correct={isCorrect}
                      aria-label={`Select option ${letter} as correct`}
                      aria-pressed={isCorrect}
                      onClick={() =>
                        setForm((prev) => ({ ...prev, correctIndex: index }))
                      }
                    >
                      {letter}
                    </button>
                    <input
                      className="quiz-bank-input"
                      placeholder={`Option ${letter}`}
                      value={option}
                      onChange={(event) =>
                        setForm((prev) => {
                          const options = [...prev.options];
                          options[index] = event.target.value;
                          return { ...prev, options };
                        })
                      }
                    />
                    <button
                      type="button"
                      className="quiz-bank-mark"
                      data-active={isCorrect}
                      onClick={() =>
                        setForm((prev) => ({ ...prev, correctIndex: index }))
                      }
                    >
                      {isCorrect ? "Correct" : "Mark correct"}
                    </button>
                  </div>
                );
              })}
            </div>
            <p className="quiz-bank-correct-summary">
              Correct answer:{" "}
              <strong>
                {String.fromCharCode(65 + form.correctIndex)}
                {form.options[form.correctIndex]?.trim()
                  ? ` — ${form.options[form.correctIndex].trim()}`
                  : " (fill this option)"}
              </strong>
            </p>
          </div>

          <div className="quiz-bank-fields">
            <label className="quiz-bank-field">
              <span>Subject</span>
              <input
                className="quiz-bank-input"
                placeholder="e.g. Anatomy"
                value={form.subject}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, subject: event.target.value }))
                }
              />
            </label>
            <label className="quiz-bank-field">
              <span>Level</span>
              <select
                className="quiz-bank-select quiz-bank-select--block"
                value={form.academicLevel}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    academicLevel: event.target.value,
                  }))
                }
              >
                {ACADEMIC_LEVELS.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>
            <label className="quiz-bank-field">
              <span>Difficulty</span>
              <select
                className="quiz-bank-select quiz-bank-select--block"
                value={form.difficulty}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    difficulty: event.target
                      .value as QuizBankQuestion["difficulty"],
                  }))
                }
              >
                {DIFFICULTIES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>
            <label className="quiz-bank-field">
              <span>Marks</span>
              <input
                className="quiz-bank-input"
                type="number"
                min={0}
                value={form.marks}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    marks: Number(event.target.value) || 1,
                  }))
                }
              />
            </label>
            <label className="quiz-bank-field">
              <span>Negative</span>
              <input
                className="quiz-bank-input"
                type="number"
                min={0}
                value={form.negativeMarks}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    negativeMarks: Number(event.target.value) || 0,
                  }))
                }
              />
            </label>
          </div>

          <label className="quiz-bank-field">
            <span>Explanation (optional)</span>
            <textarea
              className="quiz-bank-textarea"
              rows={2}
              placeholder="Shown after grading…"
              value={form.explanation}
              onChange={(event) =>
                setForm((prev) => ({
                  ...prev,
                  explanation: event.target.value,
                }))
              }
            />
          </label>

          <button
            type="button"
            className="quiz-cta mt-1 w-full justify-center"
            disabled={
              !form.prompt.trim() ||
              !form.options[form.correctIndex]?.trim() ||
              form.options.filter((row) => row.trim()).length < 2 ||
              save.isPending
            }
            onClick={() => save.mutate()}
          >
            {editing ? "Save changes" : "Add to bank"}
          </button>
        </section>
      </div>

      <Dialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Delete question?</DialogTitle>
            <DialogDescription>
              {deleteTarget
                ? `“${deleteTarget.prompt.slice(0, 120)}${
                    deleteTarget.prompt.length > 120 ? "…" : ""
                  }” will be removed from the question bank.`
                : "This question will be removed from the bank."}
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
