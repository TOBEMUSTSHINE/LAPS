import { Check, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { ElectionPosition } from "@/types";
import { POSITION_PRESETS } from "./constants";
import Chip from "./Chip";
import {
  addCustomPosition,
  togglePosition,
  updateSeats,
} from "./helpers";

export default function PositionStudio({
  list,
  setList,
  draft,
  setDraft,
}: {
  list: ElectionPosition[];
  setList: (next: ElectionPosition[]) => void;
  draft: string;
  setDraft: (value: string) => void;
}) {
  return (
    <div className="space-y-4">
      <div>
        <p className="mb-2 text-xs font-medium text-muted-foreground">
          Tap presets to include — or invent a new office
        </p>
        <div className="flex flex-wrap gap-2">
          {POSITION_PRESETS.map((name) => {
            const active = list.some(
              (item) => item.name.toLowerCase() === name.toLowerCase(),
            );
            return (
              <Chip
                key={name}
                active={active}
                onClick={() => togglePosition(list, name, setList)}
              >
                {active ? <Check className="size-3" /> : <Plus className="size-3" />}
                {name}
              </Chip>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row">
        <Input
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Create custom office (e.g. Climate Lead)"
          className="h-11 rounded-2xl"
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              addCustomPosition(list, draft, setList, setDraft);
            }
          }}
        />
        <Button
          type="button"
          className="h-11 rounded-full sm:w-auto"
          onClick={() => addCustomPosition(list, draft, setList, setDraft)}
        >
          <Plus className="size-4" />
          Add office
        </Button>
      </div>

      {list.length === 0 ? (
        <p className="rounded-2xl bg-amber-50 px-3 py-2.5 text-xs text-amber-800 dark:bg-amber-500/10 dark:text-amber-200">
          No offices selected — applicants would type any position freely.
        </p>
      ) : (
        <div className="space-y-2">
          {list.map((position, index) => (
            <div
              key={position.name}
              className="election-rise flex min-w-0 items-center gap-2 rounded-2xl border border-black/6 bg-muted/30 px-2.5 py-2.5 dark:border-white/10 sm:px-3"
              style={{ animationDelay: `${index * 40}ms` }}
            >
              <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-xs font-bold text-primary">
                {index + 1}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{position.name}</p>
                <p className="text-[11px] text-muted-foreground">Seats available</p>
              </div>
              <Input
                type="number"
                min={1}
                value={position.seats}
                onChange={(event) =>
                  updateSeats(
                    list,
                    position.name,
                    Number(event.target.value),
                    setList,
                  )
                }
                className="h-9 w-14 shrink-0 rounded-xl text-center sm:w-16"
              />
              <Button
                type="button"
                size="icon"
                variant="ghost"
                className="size-9 shrink-0 rounded-full text-muted-foreground hover:text-destructive"
                onClick={() =>
                  setList(list.filter((item) => item.name !== position.name))
                }
              >
                <Trash2 className="size-3.5" />
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
