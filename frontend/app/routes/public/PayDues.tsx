import { useEffect } from "react";
import { Link } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { Copy, Upload } from "lucide-react";
import { getSettings, logDuesQrScan } from "@/lib/api";
import { money, queryError } from "@/components/laps/format";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { DUES_PAY_PATH, DUES_UPLOAD_PATH } from "@/lib/duesPay";
import { ArrowPill, SoftPanel } from "./shell/primitives";

export function meta() {
  return [{ title: "Pay dues · LAPS" }];
}

export default function PayDues() {
  const { data: session } = authClient.useSession();
  const settings = useQuery({ queryKey: ["settings"], queryFn: getSettings });
  const bank = settings.data;
  const loggedIn = Boolean(session?.user);
  const role = (session?.user as { role?: string } | undefined)?.role;
  const isStudent = role === "student";

  useEffect(() => {
    const key = "laps-dues-qr-scan-logged";
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch {
      /* private mode */
    }
    void logDuesQrScan({
      path: DUES_PAY_PATH,
      referrer: typeof document !== "undefined" ? document.referrer : "",
    }).catch(() => {
      /* analytics must not block pay page */
    });
  }, []);

  const uploadHref = isStudent
    ? DUES_UPLOAD_PATH
    : loggedIn
      ? "/dashboard"
      : `/login?next=${encodeURIComponent(DUES_UPLOAD_PATH)}`;

  async function copyAccount() {
    if (!bank?.accountNumber) return;
    try {
      await navigator.clipboard.writeText(bank.accountNumber);
      toast.success("Account number copied");
    } catch {
      toast.error("Could not copy");
    }
  }

  return (
    <div className="pub-wrap pb-16 pt-8 sm:pt-10">
      <div className="mx-auto max-w-lg space-y-5">
        <div className="text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-(--pub-grey)">
            LAPS association dues
          </p>
          <h1 className="font-display mt-2 text-3xl font-bold tracking-tight text-(--pub-ink)">
            Transfer details
          </h1>
          <p className="mt-2 text-sm text-(--pub-grey)">
            Pay to this account, then upload your receipt for verification.
          </p>
        </div>

        {settings.isError ? (
          <p className="text-center text-sm text-destructive">
            {queryError(settings.error)}
          </p>
        ) : null}

        <SoftPanel className="space-y-3">
          <Detail label="Bank name" value={bank?.bankName} />
          <Detail label="Account name" value={bank?.accountName} />
          <div className="rounded-2xl bg-white px-4 py-3">
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-(--pub-grey)">
              Account number
            </p>
            <div className="mt-1 flex items-center justify-between gap-2">
              <p className="font-mono text-lg font-bold tracking-wide text-(--pub-ink)">
                {bank?.accountNumber || "—"}
              </p>
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="h-9 shrink-0 rounded-full"
                disabled={!bank?.accountNumber}
                onClick={copyAccount}
              >
                <Copy className="size-3.5" />
                Copy
              </Button>
            </div>
          </div>
          <Detail
            label="Amount"
            value={bank ? money(bank.duesAmount, bank.duesCurrency) : undefined}
          />
          <Detail label="Session" value={bank?.duesSession} />
          {bank?.duesInstructions ? (
            <p className="text-sm text-(--pub-grey)">{bank.duesInstructions}</p>
          ) : null}
        </SoftPanel>

        <div className="rounded-[1.75rem] border border-(--pub-line) bg-(--pub-gold)/25 p-5 text-center">
          <p className="font-display text-lg font-bold text-(--pub-ink)">
            {loggedIn && isStudent
              ? "Ready to upload your receipt?"
              : loggedIn
                ? "Student portal required"
                : "Almost done — sign in to upload"}
          </p>
          <p className="mt-1 text-sm text-(--pub-grey)">
            {loggedIn && isStudent
              ? "Open the dues page and attach your transfer screenshot."
              : loggedIn
                ? "Dues receipt upload is available on student accounts."
                : "Log in to LAPS, then upload your payment receipt for verification."}
          </p>
          <div className="mt-4 flex justify-center">
            <ArrowPill to={uploadHref} tone="ink">
              <Upload className="size-4" />
              {loggedIn && isStudent
                ? "Upload receipt"
                : loggedIn
                  ? "Go to dashboard"
                  : "Sign in & upload receipt"}
            </ArrowPill>
          </div>
          {!loggedIn ? (
            <p className="mt-3 text-xs text-(--pub-grey)">
              New here?{" "}
              <Link to="/register" className="font-semibold underline">
                Create a Physiotherapy student account
              </Link>
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function Detail({ label, value }: { label: string; value?: string }) {
  return (
    <div className="rounded-2xl bg-white px-4 py-3">
      <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-(--pub-grey)">
        {label}
      </p>
      <p className="mt-1 font-semibold text-(--pub-ink)">{value || "—"}</p>
    </div>
  );
}
