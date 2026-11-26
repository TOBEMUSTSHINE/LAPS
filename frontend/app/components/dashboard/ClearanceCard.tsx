import { Link } from "react-router";
import { IdCard, ShieldCheck } from "lucide-react";
import { DashCard, SegmentedProgress } from "@/components/dashboard/shell";

export default function ClearanceCard({
  percent,
  paid,
  pending,
  unpaid,
  provisional,
  pendingReceipts,
  delay = 0,
}: {
  percent: number;
  paid: number;
  pending: number;
  unpaid: number;
  provisional: number;
  pendingReceipts: number;
  delay?: number;
}) {
  return (
    <DashCard className="flex h-full flex-col" delay={delay}>
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold tracking-tight">
            Onboarding clearance
          </h2>
          <p className="text-xs text-muted-foreground">
            Matric + dues progress across membership
          </p>
        </div>
        <p className="text-3xl font-semibold tabular-nums text-primary">
          {percent}%
        </p>
      </div>

      <SegmentedProgress
        segments={[
          { value: paid, className: "bg-primary", label: "Paid" },
          { value: pending, className: "bg-[#8fa3c7]", label: "Pending" },
          {
            value: unpaid,
            className: "bg-[#d7e0ec] dark:bg-white/15",
            label: "Unpaid",
          },
        ]}
        caption="Paid · Pending review · Unpaid"
      />

      <div className="mt-auto space-y-2.5 pt-5">
        <Link
          to="/dues-verification"
          className="flex items-center justify-between rounded-2xl bg-muted/70 px-3 py-3 text-sm text-foreground transition hover:bg-muted"
        >
          <span className="inline-flex items-center gap-2 font-medium">
            <ShieldCheck className="size-4 text-primary" />
            Pending receipts
          </span>
          <span className="font-semibold tabular-nums">{pendingReceipts}</span>
        </Link>
        <Link
          to="/students"
          className="flex items-center justify-between rounded-2xl bg-muted/70 px-3 py-3 text-sm text-foreground transition hover:bg-muted"
        >
          <span className="inline-flex items-center gap-2 font-medium">
            <IdCard className="size-4 text-primary" />
            Provisional matric
          </span>
          <span className="font-semibold tabular-nums">{provisional}</span>
        </Link>
      </div>
    </DashCard>
  );
}
