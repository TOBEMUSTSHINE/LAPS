import { useMemo, useState } from "react";
import { Link, useParams } from "react-router";
import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { castVote, getElection } from "@/lib/api";
import { queryError } from "@/components/laps/format";
import { DashCard, DashPage } from "@/components/dashboard/shell";
import { cn } from "@/lib/utils";

export function meta() {
  return [{ title: "Ballot · LAPS" }];
}

export default function Vote() {
  const { id = "" } = useParams();
  const { data: session } = authClient.useSession();
  const election = useQuery({
    queryKey: ["election", id],
    queryFn: () => getElection(id),
    enabled: Boolean(id),
  });
  const [choices, setChoices] = useState<Record<string, string>>({});
  const [done, setDone] = useState<string[]>([]);
  const [openManifesto, setOpenManifesto] = useState<Record<string, boolean>>(
    {},
  );

  const positions = useMemo(() => {
    const groups = new Map<
      string,
      NonNullable<typeof election.data>["candidates"]
    >();
    for (const candidate of election.data?.candidates ?? []) {
      const list = groups.get(candidate.position) ?? [];
      list.push(candidate);
      groups.set(candidate.position, list);
    }
    return [...groups.entries()];
  }, [election.data]);

  const vote = useMutation({
    mutationFn: async () => {
      const pending = Object.entries(choices).filter(
        ([position]) => !done.includes(position),
      );
      for (const [position, candidateId] of pending) {
        await castVote(id, candidateId);
        setDone((current) => [...current, position]);
      }
    },
    onSuccess: () => toast.success("Ballot submitted"),
    onError: (error) => toast.error(queryError(error)),
  });

  if (election.isLoading) {
    return <p className="text-sm text-muted-foreground">Loading ballot…</p>;
  }
  if (election.isError) {
    return (
      <p className="text-sm text-destructive">{queryError(election.error)}</p>
    );
  }
  const item = election.data!;
  const me = session?.user.id;

  return (
    <DashPage>
      <Link to={`/app/elections/${id}`} className="text-sm font-medium text-primary">
        Back to {item.title}
      </Link>
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Ballot</h1>
        <p className="text-sm text-muted-foreground">
          One choice per position. Open a manifesto only if you want to read it
          before voting.
          {item.allowSelfVote
            ? " You may vote for yourself."
            : " Self-votes are blocked for this election."}
        </p>
      </div>
      {positions.map(([position, candidates]) => (
        <DashCard key={position}>
          <h2 className="mb-3 text-base font-semibold">{position}</h2>
          <div className="space-y-3">
            {candidates.map((candidate) => {
              const isSelf = candidate.user && candidate.user === me;
              const hasManifesto = Boolean(candidate.manifesto?.trim());
              const manifestoOpen = Boolean(openManifesto[candidate._id]);
              return (
                <div
                  key={candidate._id}
                  className="rounded-2xl border border-black/5 bg-white/60 p-3 dark:border-white/10 dark:bg-white/5"
                >
                  <label className="flex cursor-pointer gap-3">
                    <input
                      type="radio"
                      name={position}
                      className="mt-1"
                      checked={choices[position] === candidate._id}
                      onChange={() =>
                        setChoices((current) => ({
                          ...current,
                          [position]: candidate._id,
                        }))
                      }
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block font-medium">
                        {candidate.name}
                        {isSelf ? " (you)" : ""}
                      </span>
                    </span>
                  </label>

                  {hasManifesto ? (
                    <div className="mt-2 pl-7">
                      <button
                        type="button"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-primary"
                        onClick={() =>
                          setOpenManifesto((current) => ({
                            ...current,
                            [candidate._id]: !current[candidate._id],
                          }))
                        }
                      >
                        {manifestoOpen ? "Hide manifesto" : "Preview manifesto"}
                        <ChevronDown
                          className={cn(
                            "size-3.5 transition-transform",
                            manifestoOpen && "rotate-180",
                          )}
                        />
                      </button>
                      {manifestoOpen ? (
                        <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
                          {candidate.manifesto}
                        </p>
                      ) : null}
                    </div>
                  ) : (
                    <p className="mt-2 pl-7 text-xs text-muted-foreground">
                      No manifesto submitted
                    </p>
                  )}
                </div>
              );
            })}
            {done.includes(position) && (
              <p className="text-xs text-primary">
                Vote recorded for this position.
              </p>
            )}
          </div>
        </DashCard>
      ))}
      <Button
        className="rounded-full"
        disabled={
          vote.isPending ||
          Object.keys(choices).length === 0 ||
          item.status !== "open"
        }
        onClick={() => vote.mutate()}
      >
        {item.status === "open" ? "Submit votes" : "Voting is closed"}
      </Button>
    </DashPage>
  );
}
