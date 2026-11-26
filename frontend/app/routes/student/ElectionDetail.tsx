import { useMemo, useState } from "react";
import { Link, useParams } from "react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  getElection,
  getElectionResults,
  listElectionFeed,
  postElectionFeed,
  registerForElection,
} from "@/lib/api";
import { formatWhen, queryError } from "@/components/laps/format";
import { DashCard, DashPage, StatusPill } from "@/components/dashboard/shell";
import { useSteppedNumber } from "@/hooks/useSteppedNumber";
import { cn } from "@/lib/utils";

function SteppedVotes({ value, live }: { value: number; live: boolean }) {
  const shown = useSteppedNumber(value, { live, step: 3, intervalMs: 280 });
  return (
    <span className="tabular-nums">
      {shown} {shown === 1 ? "vote" : "votes"}
    </span>
  );
}

export function meta() {
  return [{ title: "Election · LAPS" }];
}

export default function ElectionDetail() {
  const { id = "" } = useParams();
  const client = useQueryClient();
  const [body, setBody] = useState("");
  const [position, setPosition] = useState("");
  const [manifesto, setManifesto] = useState("");

  const election = useQuery({
    queryKey: ["election", id],
    queryFn: () => getElection(id),
    enabled: Boolean(id),
  });
  const resultsLive = election.data?.status === "open";
  const results = useQuery({
    queryKey: ["election-results", id],
    queryFn: () => getElectionResults(id),
    enabled: Boolean(id),
    refetchInterval: resultsLive ? 6_000 : false,
    refetchIntervalInBackground: false,
    staleTime: resultsLive ? 2_500 : 30_000,
  });
  const feed = useQuery({
    queryKey: ["election-feed", id],
    queryFn: () => listElectionFeed(id),
    enabled: Boolean(id),
  });

  const refreshElection = () => {
    client.invalidateQueries({ queryKey: ["election", id] });
    client.invalidateQueries({ queryKey: ["election-results", id] });
  };

  const post = useMutation({
    mutationFn: () => postElectionFeed(id, body),
    onSuccess: () => {
      setBody("");
      client.invalidateQueries({ queryKey: ["election-feed", id] });
    },
    onError: (error) => toast.error(queryError(error)),
  });

  const register = useMutation({
    mutationFn: () =>
      registerForElection(id, {
        position: position.trim(),
        manifesto: manifesto.trim() || undefined,
      }),
    onSuccess: () => {
      setManifesto("");
      refreshElection();
      toast.success("You are registered as a candidate");
    },
    onError: (error) => toast.error(queryError(error)),
  });

  const item = election.data;
  const positions = item?.eligibility?.allowedPositions?.length
    ? item.eligibility.allowedPositions
    : item?.allowedPositions ?? [];

  const positionOptions = useMemo(() => positions, [positions]);

  if (election.isLoading) {
    return <p className="text-sm text-muted-foreground">Loading election…</p>;
  }
  if (election.isError) {
    return (
      <p className="text-sm text-destructive">{queryError(election.error)}</p>
    );
  }
  if (!item) return null;

  const eligibility = item.eligibility;
  const alreadyIn = Boolean(item.myCandidate);

  return (
    <DashPage>
      <Link to="/app/elections" className="text-sm font-medium text-primary">
        All elections
      </Link>
      <DashCard>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">
              {item.title}
            </h1>
            <p className="text-sm text-muted-foreground">{item.description}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Self-vote {item.allowSelfVote ? "is allowed" : "is turned off"}
            </p>
          </div>
          {item.status === "open" && (
            <Button asChild className="rounded-full">
              <Link to={`/app/elections/${id}/vote`}>Cast ballot</Link>
            </Button>
          )}
        </div>
      </DashCard>

      <DashCard className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-semibold">Candidate registration</h2>
            <p className="text-xs text-muted-foreground">
              Only members who meet the admin requirements can register.
            </p>
          </div>
          <StatusPill
            tone={
              alreadyIn
                ? "success"
                : eligibility?.canRegister
                  ? "success"
                  : "warning"
            }
          >
            {alreadyIn
              ? "Registered"
              : eligibility?.canRegister
                ? "Eligible"
                : "Not eligible"}
          </StatusPill>
        </div>

        <ul className="space-y-2">
          {(eligibility?.checks ?? []).map((check) => (
            <li key={check.key} className="flex items-start gap-2.5 text-sm">
              <span
                className={cn(
                  "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full",
                  check.ok
                    ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
                    : "bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300",
                )}
              >
                {check.ok ? (
                  <Check className="size-3" strokeWidth={3} />
                ) : (
                  <X className="size-3" strokeWidth={3} />
                )}
              </span>
              <span className={check.ok ? "text-foreground" : "text-muted-foreground"}>
                {check.label}
              </span>
            </li>
          ))}
        </ul>

        {alreadyIn ? (
          <div className="rounded-2xl bg-muted/70 px-3 py-3 text-sm dark:bg-white/5">
            <p className="font-medium">
              You are running as {item.myCandidate?.position}
            </p>
            {item.myCandidate?.manifesto ? (
              <p className="mt-1 text-muted-foreground">{item.myCandidate.manifesto}</p>
            ) : null}
          </div>
        ) : eligibility?.canRegister ? (
          <div className="space-y-3 rounded-[22px] border border-primary/15 bg-primary/4 p-4 dark:bg-primary/10">
            <p className="text-sm font-semibold text-foreground">
              You meet the requirements — apply below
            </p>
            {positionOptions.length > 0 ? (
              <Select value={position} onValueChange={setPosition}>
                <SelectTrigger className="h-12 rounded-xl">
                  <SelectValue placeholder="Choose a position" />
                </SelectTrigger>
                <SelectContent>
                  {positionOptions.map((option) => (
                    <SelectItem key={option} value={option}>
                      {option}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : (
              <Input
                className="h-12 rounded-xl"
                placeholder="Position you want to contest"
                value={position}
                onChange={(event) => setPosition(event.target.value)}
              />
            )}
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-muted-foreground">
                {item.requirements?.requireManifesto
                  ? "Your manifesto (required — voters can preview this before they vote)"
                  : "Your manifesto (optional — voters can preview this before they vote)"}
              </p>
              <Textarea
                className="min-h-30 rounded-xl"
                placeholder="Write what you stand for, your plans, and why students should vote for you"
                value={manifesto}
                onChange={(event) => setManifesto(event.target.value)}
                required={Boolean(item.requirements?.requireManifesto)}
              />
            </div>
            <Button
              className="h-11 w-full rounded-full sm:w-auto"
              disabled={
                !position.trim() ||
                register.isPending ||
                (Boolean(item.requirements?.requireManifesto) &&
                  !manifesto.trim())
              }
              onClick={() => register.mutate()}
            >
              {register.isPending ? "Submitting…" : "Apply as candidate"}
            </Button>
          </div>
        ) : (
          <div className="rounded-[22px] bg-muted/70 px-4 py-3 text-sm dark:bg-white/5">
            <p className="font-medium">Application is not available to you</p>
            <p className="mt-1 text-muted-foreground">
              {eligibility?.reasons?.length
                ? `Missing: ${eligibility.reasons.join("; ")}.`
                : "Registration is closed for this election."}
            </p>
            <p className="mt-2 text-xs text-muted-foreground">
              Only members whose academic level was selected by admins — and who
              meet the other requirements — can see the Apply button.
            </p>
          </div>
        )}
      </DashCard>

      <section className="space-y-2">
        <h2 className="font-medium">Results so far</h2>
        {(results.data?.results ?? item.candidates).map((candidate) => (
          <DashCard
            key={candidate._id}
            className="flex items-center justify-between py-3 text-sm"
          >
            <div>
              <p className="font-semibold">{candidate.name}</p>
              <p className="text-muted-foreground">{candidate.position}</p>
            </div>
            <p>
              <SteppedVotes
                value={candidate.votes ?? 0}
                live={Boolean(resultsLive)}
              />
            </p>
          </DashCard>
        ))}
      </section>

      <section className="space-y-3">
        <h2 className="font-medium">Campaign feed</h2>
        <DashCard className="space-y-3">
          <Textarea
            value={body}
            onChange={(event) => setBody(event.target.value)}
            placeholder="Share an update"
            className="rounded-2xl"
          />
          <Button
            className="rounded-full"
            disabled={!body.trim() || post.isPending}
            onClick={() => post.mutate()}
          >
            Post
          </Button>
        </DashCard>
        {(feed.data ?? []).map((entry) => (
          <DashCard key={entry._id} className="text-sm">
            <p className="whitespace-pre-wrap">{entry.body}</p>
            <p className="mt-2 text-xs text-muted-foreground">
              {formatWhen(entry.createdAt)}
            </p>
          </DashCard>
        ))}
      </section>
    </DashPage>
  );
}
