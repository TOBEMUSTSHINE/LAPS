import { useQuery } from "@tanstack/react-query";
import { Globe, ScanLine, UserRound } from "lucide-react";
import { getDuesQrScans } from "@/lib/api";
import { queryError } from "@/components/laps/format";
import { DashCard } from "@/components/dashboard/shell";
import { cn } from "@/lib/utils";

function when(iso?: string) {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return iso;
  }
}

function shortUa(ua?: string) {
  if (!ua) return "Unknown device";
  if (/iPhone|iPad/i.test(ua)) return "iOS";
  if (/Android/i.test(ua)) return "Android";
  if (/Windows/i.test(ua)) return "Windows";
  if (/Mac OS/i.test(ua)) return "macOS";
  if (/Linux/i.test(ua)) return "Linux";
  return ua.slice(0, 48);
}

export function QrScanPanel() {
  const scans = useQuery({
    queryKey: ["dues-qr-scans"],
    queryFn: () => getDuesQrScans(80),
    refetchInterval: 30_000,
  });

  const totals = scans.data?.totals;
  const rows = scans.data?.scans ?? [];

  return (
    <DashCard className="rounded-3xl! space-y-3 p-3.5 sm:p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            QR pay scans
          </p>
          <h2 className="mt-0.5 text-base font-semibold tracking-tight">
            Who opened the payment page
          </h2>
        </div>
        <span className="flex size-9 items-center justify-center rounded-2xl bg-muted/70 text-muted-foreground">
          <ScanLine className="size-4" />
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {[
          { label: "Total scans", value: totals?.scans },
          { label: "Unique IPs", value: totals?.uniqueIps },
          { label: "Logged in", value: totals?.identified },
          { label: "Anonymous", value: totals?.anonymous },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-[18px] border border-black/6 bg-muted/40 px-3 py-2.5 dark:border-white/10"
          >
            <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
              {stat.label}
            </p>
            <p className="mt-1 text-xl font-semibold tabular-nums">
              {scans.isLoading && totals == null ? "—" : (stat.value ?? 0)}
            </p>
          </div>
        ))}
      </div>

      {scans.isError ? (
        <p className="text-sm text-destructive">{queryError(scans.error)}</p>
      ) : null}

      <div className="max-h-88 space-y-2 overflow-y-auto pr-0.5">
        {scans.isLoading && rows.length === 0 ? (
          <div className="space-y-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-16 animate-pulse rounded-[18px] bg-muted/60"
              />
            ))}
          </div>
        ) : rows.length === 0 ? (
          <p className="rounded-[18px] border border-dashed border-black/8 px-3 py-6 text-center text-sm text-muted-foreground dark:border-white/10">
            No QR scans yet. Counts appear when someone opens /pay.
          </p>
        ) : (
          rows.map((row) => {
            const person = row.person;
            return (
              <div
                key={row._id}
                className={cn(
                  "rounded-[18px] border border-black/6 bg-white/90 px-3 py-2.5 dark:border-white/10 dark:bg-card/90",
                )}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0 space-y-0.5">
                    <p className="font-mono text-sm font-semibold tracking-tight">
                      {row.ip || "unknown"}
                    </p>
                    {person ? (
                      <p className="flex items-center gap-1.5 text-sm font-medium">
                        <UserRound className="size-3.5 shrink-0 text-muted-foreground" />
                        <span className="truncate">
                          {person.name || "Member"}
                          {person.matricNumber
                            ? ` · ${person.matricNumber}`
                            : ""}
                        </span>
                      </p>
                    ) : (
                      <p className="text-xs text-muted-foreground">
                        Anonymous visitor (not signed in)
                      </p>
                    )}
                    {person?.email ? (
                      <p className="truncate text-xs text-muted-foreground">
                        {person.email}
                        {person.phone ? ` · ${person.phone}` : ""}
                      </p>
                    ) : null}
                    {person?.academicLevel || person?.department ? (
                      <p className="text-xs text-muted-foreground">
                        {[person.department, person.academicLevel, person.duesStatus]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    ) : null}
                  </div>
                  <div className="text-right text-[11px] text-muted-foreground">
                    <p>{when(row.createdAt)}</p>
                    <p className="mt-0.5 flex items-center justify-end gap-1">
                      <Globe className="size-3" />
                      {shortUa(row.userAgent)}
                    </p>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </DashCard>
  );
}
