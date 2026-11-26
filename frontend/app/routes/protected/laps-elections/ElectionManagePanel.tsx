import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DashCard } from "@/components/dashboard/shell";
import CriteriaStudio from "./CriteriaStudio";
import PositionStudio from "./PositionStudio";
import type { LapsElectionsPage } from "./useLapsElectionsPage";

export default function ElectionManagePanel({
  page,
}: {
  page: LapsElectionsPage;
}) {
  const {
    selected,
    detail,
    editPositions,
    setEditPositions,
    editCustomPosition,
    setEditCustomPosition,
    editRequirements,
    setEditRequirements,
    customRule,
    setCustomRule,
    candidate,
    setCandidate,
    saveManage,
    add,
    drop,
    toggleAllowRegistrationOnSelected,
  } = page;

  if (!selected || !detail.data) return null;

  return (
    <DashCard className="election-rise space-y-5 rounded-[28px]!">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">
            Manage · {detail.data.title}
          </h2>
          <p className="text-xs text-muted-foreground">
            Edit offices, criteria, and staff-add candidates.
          </p>
        </div>
        <Button
          className="rounded-full"
          disabled={saveManage.isPending}
          onClick={() => saveManage.mutate()}
        >
          {saveManage.isPending ? "Saving…" : "Save rules"}
        </Button>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-3">
          <p className="text-sm font-semibold">Offices</p>
          <PositionStudio
            list={editPositions}
            setList={setEditPositions}
            draft={editCustomPosition}
            setDraft={setEditCustomPosition}
          />
        </div>
        <div className="space-y-3">
          <p className="text-sm font-semibold">Criteria</p>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              className="size-4 rounded border"
              checked={detail.data.allowRegistration !== false}
              onChange={(event) =>
                toggleAllowRegistrationOnSelected(event.target.checked)
              }
            />
            Student self-registration enabled
          </label>
          <CriteriaStudio
            req={editRequirements}
            setReq={setEditRequirements}
            customRule={customRule}
            setCustomRule={setCustomRule}
          />
        </div>
      </div>

      <div className="space-y-3 border-t border-black/5 pt-4 dark:border-white/10">
        <p className="text-sm font-semibold">Add candidate (staff)</p>
        <div className="grid gap-2 sm:grid-cols-3">
          <Input
            placeholder="Name"
            value={candidate.name}
            onChange={(event) =>
              setCandidate({ ...candidate, name: event.target.value })
            }
            className="h-11 rounded-2xl"
          />
          {editPositions.length > 0 ? (
            <Select
              value={candidate.position}
              onValueChange={(value) =>
                setCandidate({ ...candidate, position: value })
              }
            >
              <SelectTrigger className="h-11 rounded-2xl">
                <SelectValue placeholder="Position" />
              </SelectTrigger>
              <SelectContent>
                {editPositions.map((position) => (
                  <SelectItem key={position.name} value={position.name}>
                    {position.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          ) : (
            <Input
              placeholder="Position"
              value={candidate.position}
              onChange={(event) =>
                setCandidate({ ...candidate, position: event.target.value })
              }
              className="h-11 rounded-2xl"
            />
          )}
          <Input
            placeholder="Manifesto"
            value={candidate.manifesto}
            onChange={(event) =>
              setCandidate({ ...candidate, manifesto: event.target.value })
            }
            className="h-11 rounded-2xl"
          />
        </div>
        <Button
          className="rounded-full"
          disabled={!candidate.name || !candidate.position || add.isPending}
          onClick={() => add.mutate()}
        >
          Add candidate
        </Button>
        <div className="space-y-2">
          {(detail.data.candidates ?? []).map((person) => (
            <div
              key={person._id}
              className="flex items-center justify-between gap-3 rounded-2xl border border-black/5 px-3 py-2.5 text-sm dark:border-white/10"
            >
              <div className="min-w-0">
                <p className="truncate font-medium">{person.name}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {person.position}
                  {person.user ? " · linked student" : ""}
                </p>
              </div>
              <Button
                size="sm"
                variant="ghost"
                className="rounded-full text-destructive"
                onClick={() => drop.mutate(person._id)}
              >
                Remove
              </Button>
            </div>
          ))}
        </div>
      </div>
    </DashCard>
  );
}
