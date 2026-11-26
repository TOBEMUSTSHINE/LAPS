import { useEffect, useState } from "react";
import { Link } from "react-router";
import { Cookie } from "lucide-react";
import { Button } from "@/components/ui/button";

const STORAGE_KEY = "laps-cookie-consent";
const CONSENT_VERSION = 1;

type ConsentState = {
  version: number;
  essential: true;
  optional: boolean;
  decidedAt: string;
};

function readConsent(): ConsentState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ConsentState;
    if (parsed?.version !== CONSENT_VERSION) return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeConsent(optional: boolean) {
  const payload: ConsentState = {
    version: CONSENT_VERSION,
    essential: true,
    optional,
    decidedAt: new Date().toISOString(),
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  return payload;
}

export function getCookieConsent() {
  if (typeof window === "undefined") return null;
  return readConsent();
}

/** First-party cookie preference banner — essential auth cookies always allowed. */
export default function CookieConsent() {
  const [visible, setVisible] = useState(false);
  const [optional, setOptional] = useState(false);

  useEffect(() => {
    setVisible(!readConsent());
  }, []);

  if (!visible) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-80 p-3 sm:p-4">
      <div className="mx-auto flex max-w-3xl flex-col gap-3 rounded-3xl border border-black/10 bg-white/95 p-4 shadow-[0_20px_50px_-28px_rgba(1,35,96,0.55)] backdrop-blur-md dark:border-white/10 dark:bg-[#0b1220]/95 sm:flex-row sm:items-end sm:gap-4 sm:p-5">
        <div className="flex min-w-0 flex-1 gap-3">
          <span className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-2xl bg-[#012360]/10 text-[#012360] dark:bg-white/10 dark:text-white">
            <Cookie className="size-4" />
          </span>
          <div className="min-w-0 space-y-2">
            <p className="text-sm font-semibold text-[#012360] dark:text-white">
              Cookies on LAPS
            </p>
            <p className="text-xs leading-relaxed text-muted-foreground">
              We use essential cookies to keep you signed in securely. Optional
              cookies help improve the experience. See{" "}
              <Link to="/about" className="font-semibold text-primary underline">
                About LAPS
              </Link>{" "}
              for membership details.
            </p>
            <label className="flex items-center gap-2 text-xs text-muted-foreground">
              <input
                type="checkbox"
                className="size-3.5 rounded border"
                checked={optional}
                onChange={(event) => setOptional(event.target.checked)}
              />
              Allow optional preference cookies
            </label>
          </div>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2 sm:flex-col">
          <Button
            type="button"
            variant="outline"
            className="rounded-full"
            onClick={() => {
              writeConsent(false);
              setVisible(false);
            }}
          >
            Essential only
          </Button>
          <Button
            type="button"
            className="rounded-full bg-[#012360] text-white hover:bg-[#0d357d]"
            onClick={() => {
              writeConsent(true);
              setVisible(false);
            }}
          >
            Accept
          </Button>
        </div>
      </div>
    </div>
  );
}
