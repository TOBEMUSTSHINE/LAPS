import { useEffect } from "react";
import { Link } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { Brain, ChevronRight, Lock, Wallet } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { listAiStudy } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { queryError } from "@/components/laps/format";
import { DashCard, DashPage, PageHeader } from "@/components/dashboard/shell";

export function meta() {
  return [{ title: "AI study · LAPS" }];
}

export default function AiStudy() {
  const { data: session, refetch: refetchSession } = authClient.useSession();
  const user = session?.user as
    | (NonNullable<typeof session>["user"] & {
        academicLevel?: string;
        duesStatus?: string;
        aiAccessActive?: boolean;
        aiAccessExpiresAt?: string | null;
      })
    | undefined;

  // Pick up dues → AI grant without requiring a full re-login.
  useEffect(() => {
    void refetchSession();
  }, [refetchSession]);

  const duesPaid = user?.duesStatus === "paid";
  const expiry = user?.aiAccessExpiresAt
    ? new Date(user.aiAccessExpiresAt)
    : null;
  const expired =
    expiry !== null &&
    !Number.isNaN(expiry.getTime()) &&
    expiry.getTime() <= Date.now();
  const aiOpen = Boolean(user?.aiAccessActive) && !expired;
  const level = user?.academicLevel?.trim() || "";

  const materials = useQuery({
    queryKey: ["ai-study", "student", level],
    queryFn: () => listAiStudy(level ? { level } : undefined),
    enabled: aiOpen,
    retry: false,
  });

  return (
    <DashPage>
      <PageHeader
        title="AI study"
        subtitle={
          level
            ? `Packs for ${level}. Unlocked after dues verification.`
            : "Ready packs for your academic level after dues verification."
        }
      />

      {!aiOpen ? (
        <DashCard className="space-y-3">
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
              <Lock className="size-4" />
            </span>
            <div className="min-w-0 space-y-1">
              <p className="font-semibold">AI Study is locked</p>
              <p className="text-sm text-muted-foreground">
                {!duesPaid
                  ? user?.duesStatus === "pending"
                    ? "Your dues receipt is pending review. Once verified, AI Study unlocks for your academic level."
                    : "Verify association dues to unlock AI Study packs for your level."
                  : expired
                    ? "Your AI Study entitlement has expired. Re-verify dues or contact an academic admin."
                    : "Dues are paid, but AI access is not active yet. Refresh after verification or contact support."}
              </p>
            </div>
          </div>
          <Button asChild className="rounded-full">
            <Link to="/app/dues">
              <Wallet className="size-4" />
              Go to dues
            </Link>
          </Button>
        </DashCard>
      ) : null}

      {aiOpen && materials.isError ? (
        <p className="text-sm text-destructive">
          {queryError(materials.error)}
        </p>
      ) : null}

      {aiOpen ? (
        <div className="grid gap-3">
          {(materials.data ?? []).map((item) => (
            <Link key={item._id} to={`/app/ai-study/${item._id}`}>
              <DashCard className="flex items-center justify-between gap-3 hover:bg-white/90 dark:hover:bg-white/5">
                <div className="flex items-center gap-3">
                  <span className="flex size-10 items-center justify-center rounded-2xl bg-primary/8 text-primary">
                    <Brain className="size-4" />
                  </span>
                  <div>
                    <p className="font-semibold">{item.title}</p>
                    <p className="text-sm text-muted-foreground">
                      {[item.subject, item.academicLevel]
                        .filter(Boolean)
                        .join(" · ") || item.description}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary" className="rounded-full">
                    {item.topics?.length || 0} topics
                  </Badge>
                  <ChevronRight className="size-4 text-muted-foreground" />
                </div>
              </DashCard>
            </Link>
          ))}
          {materials.isSuccess && materials.data.length === 0 ? (
            <DashCard>
              <p className="py-6 text-center text-sm text-muted-foreground">
                {level
                  ? `No published study packs for ${level} yet.`
                  : "No published study packs match your profile yet. Add your academic level on Profile if it is missing."}
              </p>
            </DashCard>
          ) : null}
          {materials.isLoading ? (
            <p className="text-sm text-muted-foreground">Loading packs…</p>
          ) : null}
        </div>
      ) : null}
    </DashPage>
  );
}
