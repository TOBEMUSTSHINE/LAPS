import type { ReactNode } from "react";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { HOURS_12, MINUTES, selectClass } from "./constants";
import type { Meridiem } from "./types";

type TimeFields = {
  hour: string;
  minute: string;
  meridiem: Meridiem;
};

type Props = {
  label: string;
  value: TimeFields;
  onChange: (patch: Partial<TimeFields>) => void;
  hourAriaLabel: string;
  minuteAriaLabel: string;
  footer?: ReactNode;
};

export function MeridiemTimePicker({
  label,
  value,
  onChange,
  hourAriaLabel,
  minuteAriaLabel,
  footer,
}: Props) {
  return (
    <div className="space-y-2">
      <Label className="text-sm font-medium">{label}</Label>
      <div className="grid grid-cols-[1fr_1fr_auto] gap-2">
        <Select
          value={value.hour}
          onValueChange={(hour) => onChange({ hour })}
        >
          <SelectTrigger className={selectClass} aria-label={hourAriaLabel}>
            <SelectValue placeholder="Hour" />
          </SelectTrigger>
          <SelectContent>
            {HOURS_12.map((hour) => (
              <SelectItem key={hour} value={hour}>
                {hour}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          value={value.minute}
          onValueChange={(minute) => onChange({ minute })}
        >
          <SelectTrigger className={selectClass} aria-label={minuteAriaLabel}>
            <SelectValue placeholder="Min" />
          </SelectTrigger>
          <SelectContent>
            {MINUTES.map((minute) => (
              <SelectItem key={minute} value={minute}>
                {minute}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <div className="flex rounded-xl border border-black/10 p-1 dark:border-white/10">
          {(["AM", "PM"] as const).map((period) => (
            <button
              key={period}
              type="button"
              onClick={() => onChange({ meridiem: period })}
              className={cn(
                "min-w-12 rounded-lg px-3 py-2 text-sm font-semibold transition",
                value.meridiem === period
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted/80",
              )}
            >
              {period}
            </button>
          ))}
        </div>
      </div>
      {footer}
    </div>
  );
}