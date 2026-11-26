import { Link } from "react-router";
import { ArrowUpRight } from "lucide-react";
import { DashCard, RingStat } from "@/components/dashboard/shell";

export default function DuesRingCard({
  percent,
  paid,
  total,
  href = "/dues-verification",
  delay = 0,
}: {
  percent: number;
  paid: number;
  total: number;
  href?: string;
  delay?: number;
}) {
  return (
    <DashCard className="flex h-full flex-col items-center justify-between" delay={delay}>
      <div className="w-full text-center">
        <h2 className="text-base font-semibold tracking-tight">Dues clearance</h2>
        <p className="text-xs text-muted-foreground">Session verification rate</p>
      </div>
      <RingStat
        value={percent}
        label="Paid"
        center={
          <>
            <p className="text-2xl font-semibold tabular-nums">{Math.round(percent)}%</p>
            <p className="text-[11px] text-muted-foreground">cleared</p>
          </>
        }
      />
      <p className="text-center text-xs text-muted-foreground">
        {paid} of {total} students marked paid
      </p>
      <Link
        to={href}
        className="inline-flex items-center gap-1 text-sm font-medium text-primary"
      >
        Review queue <ArrowUpRight className="size-3.5" />
      </Link>
    </DashCard>
  );
}
