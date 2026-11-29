import { useState } from "react";
import { toast } from "sonner";
import { Mail } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createSponsorship } from "@/lib/api";
import {
  LAPS_INSTAGRAM_HANDLE,
  LAPS_INSTAGRAM_URL,
  publicContactEmail,
} from "@/lib/public-contact";
import { SPONSOR_PACKAGES } from "./packages";

export default function SponsorEnquiry({
  packageInterest,
  onPackageChange,
  supportEmail,
}: {
  packageInterest: string;
  onPackageChange: (value: string) => void;
  supportEmail?: string;
}) {
  const deskEmail = publicContactEmail(supportEmail);
  const [pending, setPending] = useState(false);
  const [sent, setSent] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formEl = event.currentTarget;
    const form = new FormData(formEl);
    setPending(true);
    try {
      await createSponsorship({
        name: String(form.get("name") || ""),
        email: String(form.get("email") || ""),
        organization: String(form.get("organization") || ""),
        phone: String(form.get("phone") || ""),
        packageInterest: String(form.get("packageInterest") || ""),
        message: String(form.get("message") || ""),
      });
      formEl.reset();
      onPackageChange("");
      setSent(true);
      toast.success("Enquiry sent to the LAPS executive");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not send enquiry",
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <section id="enquiry" className="pub-wrap scroll-mt-28 py-10 pb-16 sm:py-14" data-aos>
      <div className="grid gap-10 md:grid-cols-[0.95fr_1.05fr] md:items-start md:gap-6 lg:grid-cols-[0.9fr_1.1fr] lg:gap-12">
        <div className="text-center md:sticky md:top-24 md:text-left">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-(--pub-grey)">
            Enquiry
          </p>
          <h2 className="font-display mx-auto mt-4 max-w-[14ch] text-[clamp(1.85rem,7.5vw,2.5rem)] font-bold leading-[1.12] tracking-tight text-(--pub-ink) sm:max-w-[18ch] sm:text-3xl md:mx-0 md:max-w-[12ch] md:text-[1.85rem] lg:max-w-none lg:text-4xl lg:leading-[1.05]">
            Tell the executive what you have in mind
          </h2>
          <p className="mx-auto mt-4 max-w-md text-[15px] leading-relaxed text-(--pub-grey) sm:text-sm md:mx-0 md:max-w-none lg:max-w-sm">
            Share a package interest or a custom collaboration. We reply on the
            email you provide — professional, focused, student-first.
          </p>

          <div className="mt-8 grid gap-3 text-left sm:grid-cols-2 md:mt-6 md:grid-cols-1 lg:mt-8">
            {SPONSOR_PACKAGES.map((pkg) => (
              <button
                key={pkg.id}
                type="button"
                onClick={() => onPackageChange(pkg.id)}
                className={
                  packageInterest === pkg.id
                    ? "flex w-full items-center justify-between rounded-2xl bg-(--pub-brand) px-4 py-3.5 text-left text-sm font-semibold text-(--pub-on-brand)"
                    : "flex w-full items-center justify-between rounded-2xl border border-(--pub-line) bg-white px-4 py-3.5 text-left text-sm font-semibold text-(--pub-ink) transition hover:bg-(--pub-muted) dark:bg-white/5"
                }
              >
                {pkg.title}
                <span className="text-[10px] font-bold uppercase tracking-wider opacity-60">
                  {packageInterest === pkg.id ? "Active" : "Use"}
                </span>
              </button>
            ))}
          </div>

          <div className="mt-8 flex flex-col items-center gap-2.5 text-sm text-(--pub-grey) sm:mt-6 sm:flex-row sm:flex-wrap sm:justify-center sm:gap-x-5 sm:gap-y-2 md:items-start md:justify-start lg:mt-8 lg:flex-col lg:gap-2.5">
            <a
              href={`mailto:${deskEmail}`}
              className="inline-flex min-w-0 items-center gap-2 break-all transition hover:text-(--pub-ink)"
            >
              <Mail className="size-4 shrink-0 text-(--pub-ink)" />
              {deskEmail}
            </a>
            <a
              href={LAPS_INSTAGRAM_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 transition hover:text-(--pub-ink)"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="size-4 shrink-0 text-(--pub-ink)"
                aria-hidden
              >
                <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
              </svg>
              {LAPS_INSTAGRAM_HANDLE}
            </a>
          </div>
        </div>

        <form
          className="relative space-y-4 overflow-hidden rounded-[1.85rem] border border-(--pub-line) bg-white p-5 shadow-[0_28px_60px_-36px_rgba(1,35,96,0.35)] dark:bg-white/5 sm:p-7 md:p-6 lg:p-8"
          onSubmit={onSubmit}
        >
          <div
            aria-hidden
            className="pointer-events-none absolute -right-16 -top-16 size-40 rounded-full bg-(--pub-gold)/20 blur-3xl"
          />
          {sent ? (
            <p className="rounded-2xl bg-(--pub-gold)/15 px-4 py-3 text-sm font-medium text-(--pub-ink)">
              Received. We will contact you on the email you provided.
            </p>
          ) : null}
          <div className="grid gap-4 sm:grid-cols-2">
            <Field name="name" label="Name" required />
            <Field name="email" label="Email" type="email" required />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field name="organization" label="Organisation" />
            <Field name="phone" label="Phone" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="packageInterest">Interest</Label>
            <Input
              id="packageInterest"
              name="packageInterest"
              placeholder="Congress partner"
              value={packageInterest}
              onChange={(e) => onPackageChange(e.target.value)}
              className="h-11 rounded-full"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="message">Message</Label>
            <Textarea
              id="message"
              name="message"
              required
              minLength={10}
              placeholder="What would you like to fund, and when?"
              className="min-h-32 rounded-2xl"
            />
          </div>
          <button
            type="submit"
            disabled={pending}
            className="pub-pill-cta inline-flex w-full items-center justify-center rounded-full bg-(--pub-brand) py-3.5 text-sm font-semibold text-(--pub-on-brand) disabled:opacity-60"
          >
            {pending ? "Sending…" : "Send enquiry"}
          </button>
        </form>
      </div>
    </section>
  );
}

function Field({
  name,
  label,
  type = "text",
  required,
}: {
  name: string;
  label: string;
  type?: string;
  required?: boolean;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={name}>{label}</Label>
      <Input
        id={name}
        name={name}
        type={type}
        required={required}
        className="h-11 rounded-full"
      />
    </div>
  );
}
