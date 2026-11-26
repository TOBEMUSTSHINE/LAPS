import {
  BadgeCheck,
  Ban,
  BookOpen,
  GraduationCap,
  IdCard,
  MailCheck,
  Phone,
  Scale,
  Users,
  Vote,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ACADEMIC_LEVELS } from "@/components/laps/format";
import type { ElectionRequirements } from "@/types";
import { GENDER_OPTIONS, MEMBERSHIP_STATUS_OPTIONS } from "./constants";
import Chip from "./Chip";
import CriterionRow from "./CriterionRow";
import { toggleListValue } from "./helpers";

export default function CriteriaStudio({
  req,
  setReq,
  customRule,
  setCustomRule,
}: {
  req: ElectionRequirements;
  setReq: (next: ElectionRequirements) => void;
  customRule: string;
  setCustomRule: (value: string) => void;
}) {
  return (
    <div className="grid gap-3 lg:grid-cols-2">
      <CriterionRow
        icon={BadgeCheck}
        title="Verified (paid) dues"
        description="Only members with cleared association dues can apply."
        active={req.requirePaidDues}
        onToggle={() =>
          setReq({ ...req, requirePaidDues: !req.requirePaidDues })
        }
        delay={20}
      />
      <CriterionRow
        icon={IdCard}
        title="Confirmed matric number"
        description="Block provisional or missing matric records."
        active={req.requireConfirmedMatric}
        onToggle={() =>
          setReq({
            ...req,
            requireConfirmedMatric: !req.requireConfirmedMatric,
          })
        }
        delay={40}
      />
      <CriterionRow
        icon={Users}
        title="Active membership"
        description="Require an active (or selected) membership status."
        active={
          Boolean(req.requireActiveMembership) ||
          Boolean(req.membershipStatuses?.length)
        }
        onToggle={() =>
          setReq({
            ...req,
            requireActiveMembership: !req.requireActiveMembership,
            membershipStatuses: req.requireActiveMembership
              ? req.membershipStatuses
              : req.membershipStatuses?.length
                ? req.membershipStatuses
                : ["active"],
          })
        }
        delay={60}
      >
        <div className="flex flex-wrap gap-2">
          {MEMBERSHIP_STATUS_OPTIONS.map((option) => {
            const active = (req.membershipStatuses ?? []).includes(option.value);
            return (
              <Chip
                key={option.value}
                active={active}
                onClick={() =>
                  toggleListValue(
                    "membershipStatuses",
                    option.value,
                    req,
                    setReq,
                  )
                }
              >
                {option.label}
              </Chip>
            );
          })}
        </div>
      </CriterionRow>
      <CriterionRow
        icon={Ban}
        title="Exclude banned accounts"
        description="Banned students cannot contest while sanction is active."
        active={Boolean(req.requireNotBanned)}
        onToggle={() =>
          setReq({ ...req, requireNotBanned: !req.requireNotBanned })
        }
        delay={80}
      />
      <CriterionRow
        icon={GraduationCap}
        title="Academic Level"
        description="Choose which years can contest. If you choose none, everyone can contest."
        active={(req.academicLevels ?? []).length > 0}
        onToggle={() =>
          setReq({
            ...req,
            academicLevels: req.academicLevels.length
              ? []
              : [...ACADEMIC_LEVELS],
          })
        }
        delay={100}
      >
        <div className="flex flex-wrap gap-2">
          {ACADEMIC_LEVELS.map((level) => {
            const active = req.academicLevels.includes(level);
            return (
              <Chip
                key={level}
                active={active}
                onClick={() =>
                  toggleListValue("academicLevels", level, req, setReq)
                }
              >
                {level}
              </Chip>
            );
          })}
        </div>
      </CriterionRow>
      <CriterionRow
        icon={Users}
        title="Gender restriction"
        description="Optional — useful for gender-specific offices."
        active={(req.allowedGenders ?? []).length > 0}
        onToggle={() =>
          setReq({
            ...req,
            allowedGenders: req.allowedGenders?.length ? [] : ["Female"],
          })
        }
        delay={120}
      >
        <div className="flex flex-wrap gap-2">
          {GENDER_OPTIONS.map((gender) => {
            const active = (req.allowedGenders ?? []).includes(gender);
            return (
              <Chip
                key={gender}
                active={active}
                onClick={() =>
                  toggleListValue("allowedGenders", gender, req, setReq)
                }
              >
                {gender}
              </Chip>
            );
          })}
        </div>
      </CriterionRow>
      <CriterionRow
        icon={Scale}
        title="CGPA range"
        description="Ready for when CGPA is stored on student profiles."
        active={req.minCgpa != null || req.maxCgpa != null}
        onToggle={() =>
          setReq({
            ...req,
            minCgpa: req.minCgpa != null || req.maxCgpa != null ? null : 2.5,
            maxCgpa: req.minCgpa != null || req.maxCgpa != null ? null : 5,
          })
        }
        delay={140}
      >
        <div className="grid grid-cols-2 gap-2">
          <div>
            <p className="mb-1 text-[11px] text-muted-foreground">Minimum</p>
            <Input
              type="number"
              step="0.01"
              min={0}
              max={5}
              value={req.minCgpa ?? ""}
              onChange={(event) =>
                setReq({
                  ...req,
                  minCgpa: event.target.value
                    ? Number(event.target.value)
                    : null,
                })
              }
              className="h-10 rounded-xl"
            />
          </div>
          <div>
            <p className="mb-1 text-[11px] text-muted-foreground">Maximum</p>
            <Input
              type="number"
              step="0.01"
              min={0}
              max={5}
              value={req.maxCgpa ?? ""}
              onChange={(event) =>
                setReq({
                  ...req,
                  maxCgpa: event.target.value
                    ? Number(event.target.value)
                    : null,
                })
              }
              className="h-10 rounded-xl"
            />
          </div>
        </div>
      </CriterionRow>
      <CriterionRow
        icon={Phone}
        title="Phone on profile"
        description="Require a phone number before candidacy."
        active={Boolean(req.requirePhone)}
        onToggle={() => setReq({ ...req, requirePhone: !req.requirePhone })}
        delay={200}
      />
      <CriterionRow
        icon={MailCheck}
        title="Verified email"
        description="Only email-verified accounts may apply."
        active={Boolean(req.requireEmailVerified)}
        onToggle={() =>
          setReq({
            ...req,
            requireEmailVerified: !req.requireEmailVerified,
          })
        }
        delay={220}
      />
      <CriterionRow
        icon={BookOpen}
        title="Manifesto required"
        description="Candidates must write their manifesto when applying. Voters can preview it before they vote."
        active={Boolean(req.requireManifesto)}
        onToggle={() =>
          setReq({ ...req, requireManifesto: !req.requireManifesto })
        }
        delay={240}
      >
        <div>
          <p className="mb-1 text-[11px] text-muted-foreground">
            Minimum word count (optional)
          </p>
          <Input
            type="number"
            min={0}
            value={req.minManifestoWords ?? ""}
            onChange={(event) =>
              setReq({
                ...req,
                minManifestoWords: event.target.value
                  ? Number(event.target.value)
                  : null,
              })
            }
            className="h-10 rounded-xl"
            placeholder="e.g. 80"
          />
        </div>
      </CriterionRow>
      <CriterionRow
        icon={IdCard}
        title="Photo required"
        description="Applicants must attach a candidate photo."
        active={Boolean(req.requirePhoto)}
        onToggle={() => setReq({ ...req, requirePhoto: !req.requirePhoto })}
        delay={260}
      />
      <CriterionRow
        icon={Vote}
        title="Cap candidates per office"
        description="Stop registration once a seat slate is full."
        active={Boolean(req.maxCandidatesPerPosition)}
        onToggle={() =>
          setReq({
            ...req,
            maxCandidatesPerPosition: req.maxCandidatesPerPosition
              ? null
              : 5,
          })
        }
        delay={280}
      >
        <Input
          type="number"
          min={1}
          value={req.maxCandidatesPerPosition ?? ""}
          onChange={(event) =>
            setReq({
              ...req,
              maxCandidatesPerPosition: event.target.value
                ? Number(event.target.value)
                : null,
            })
          }
          className="h-10 rounded-xl"
          placeholder="Max candidates"
        />
      </CriterionRow>

      <div className="rounded-2xl border border-dashed border-primary/25 bg-primary/3 p-3.5 lg:col-span-2">
        <p className="text-sm font-semibold">Custom published rules</p>
        <p className="mt-0.5 text-xs text-muted-foreground">
          Shown on the student checklist (e.g. “Must have served one EXCO term”).
        </p>
        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
          <Input
            value={customRule}
            onChange={(event) => setCustomRule(event.target.value)}
            placeholder="Add a custom rule students will see"
            className="h-10 rounded-xl"
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                const value = customRule.trim();
                if (!value) return;
                setReq({
                  ...req,
                  customRules: [...(req.customRules ?? []), value],
                });
                setCustomRule("");
              }
            }}
          />
          <Button
            type="button"
            variant="outline"
            className="rounded-full"
            onClick={() => {
              const value = customRule.trim();
              if (!value) return;
              setReq({
                ...req,
                customRules: [...(req.customRules ?? []), value],
              });
              setCustomRule("");
            }}
          >
            Add rule
          </Button>
        </div>
        {(req.customRules ?? []).length > 0 ? (
          <div className="mt-3 flex flex-wrap gap-2">
            {(req.customRules ?? []).map((rule) => (
              <span
                key={rule}
                className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-[11px] font-medium shadow-sm dark:bg-card"
              >
                {rule}
                <button
                  type="button"
                  className="text-muted-foreground hover:text-destructive"
                  onClick={() =>
                    setReq({
                      ...req,
                      customRules: (req.customRules ?? []).filter(
                        (item) => item !== rule,
                      ),
                    })
                  }
                >
                  <X className="size-3" />
                </button>
              </span>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}
