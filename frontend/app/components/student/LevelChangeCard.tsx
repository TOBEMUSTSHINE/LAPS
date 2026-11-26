import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { GraduationCap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DashCard } from "@/components/dashboard/shell";
import { ACADEMIC_LEVELS, queryError } from "@/components/laps/format";
import { getMyLevelChange, requestLevelChange } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

export default function LevelChangeCard({
  currentLevel,
  className,
  delay = 200,
}: {
  currentLevel?: string;
  className?: string;
  delay?: number;
}) {
  const client = useQueryClient();
  const [toLevel, setToLevel] = useState("");
  const [note, setNote] = useState("");

  const status = useQuery({
    queryKey: ["my-level-change"],
    queryFn: getMyLevelChange,
  });

  const submit = useMutation({
    mutationFn: () => requestLevelChange({ toLevel, note }),
    onSuccess: async () => {
      toast.success("Level change submitted for review");
      setNote("");
      setToLevel("");
      client.invalidateQueries({ queryKey: ["my-level-change"] });
      await authClient.getSession();
    },
    onError: (error) => toast.error(queryError(error)),
  });

  const pending = status.data?.pending;
  const options = ACADEMIC_LEVELS.filter((level) => level !== currentLevel);

  return (
    <DashCard className={cn("flex h-full flex-col space-y-4", className)} delay={delay}>
      <div className="flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary transition duration-300 group-hover:scale-105 group-hover:bg-primary/15">
          <GraduationCap className="size-4" />
        </span>
        <div className="min-w-0">
          <h2 className="text-base font-semibold tracking-tight">Academic level</h2>
          <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
            Current:{" "}
            <span className="font-semibold text-foreground">
              {currentLevel || "Not set"}
            </span>
            . Changes need academic admin approval so AI Study packs stay correct.
          </p>
        </div>
      </div>

      {pending ? (
        <div className="mt-auto rounded-2xl border border-amber-200/80 bg-amber-50 px-3 py-3 text-sm text-amber-950 dark:border-amber-500/20 dark:bg-amber-950/30 dark:text-amber-100">
          Pending request:{" "}
          <span className="font-semibold">
            {pending.fromLevel} → {pending.toLevel}
          </span>
          . You will be notified when it is reviewed.
        </div>
      ) : (
        <div className="mt-auto space-y-3">
          <div className="space-y-1.5">
            <Label>Request new level</Label>
            <Select value={toLevel} onValueChange={setToLevel}>
              <SelectTrigger className="h-11 w-full rounded-2xl">
                <SelectValue placeholder="Select level" />
              </SelectTrigger>
              <SelectContent>
                {options.map((level) => (
                  <SelectItem key={level} value={level}>
                    {level}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Note (optional)</Label>
            <Textarea
              className="min-h-18 rounded-2xl"
              placeholder="e.g. Promoted to 200 Level this session"
              value={note}
              onChange={(event) => setNote(event.target.value)}
            />
          </div>
          <Button
            className="h-11 w-full rounded-full sm:w-auto"
            disabled={!toLevel || submit.isPending}
            onClick={() => submit.mutate()}
          >
            Submit for approval
          </Button>
        </div>
      )}
    </DashCard>
  );
}
