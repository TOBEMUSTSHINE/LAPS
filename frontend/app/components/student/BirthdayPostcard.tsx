import { useEffect, useState } from "react";
import { Cake, Download, X } from "lucide-react";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  ageFromBirthday,
  birthdayDismissKey,
  formatBirthdayLabel,
  isBirthdayToday,
} from "@/lib/birthday";
import { cn } from "@/lib/utils";

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement | null>((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

async function downloadPostcardPng({
  name,
  image,
  age,
  dateLabel,
  firstName,
  mark,
}: {
  name: string;
  image?: string | null;
  age: number | null;
  dateLabel: string;
  firstName: string;
  mark: string;
}) {
  const width = 900;
  const height = 1120;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");

  const gradient = ctx.createLinearGradient(0, 0, width * 0.4, height);
  gradient.addColorStop(0, "#0e1a33");
  gradient.addColorStop(0.55, "#012360");
  gradient.addColorStop(1, "#0d357d");
  roundRect(ctx, 0, 0, width, height, 56);
  ctx.fillStyle = gradient;
  ctx.fill();

  // Soft gold wash
  const wash = ctx.createRadialGradient(
    width * 0.85,
    height * 0.12,
    20,
    width * 0.85,
    height * 0.12,
    320,
  );
  wash.addColorStop(0, "rgba(232,163,23,0.22)");
  wash.addColorStop(1, "rgba(232,163,23,0)");
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, width, height);

  // Cake badge
  roundRect(ctx, 56, 56, 88, 88, 28);
  ctx.fillStyle = "rgba(255,255,255,0.12)";
  ctx.fill();
  ctx.font = "48px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("🎂", 100, 102);

  // Avatar
  const avatarX = width - 56 - 96;
  const avatarY = 56;
  const avatarSize = 96;
  ctx.save();
  ctx.beginPath();
  ctx.arc(
    avatarX + avatarSize / 2,
    avatarY + avatarSize / 2,
    avatarSize / 2,
    0,
    Math.PI * 2,
  );
  ctx.closePath();
  ctx.clip();
  const avatar = image ? await loadImage(image) : null;
  if (avatar) {
    const scale = Math.max(
      avatarSize / avatar.width,
      avatarSize / avatar.height,
    );
    const dw = avatar.width * scale;
    const dh = avatar.height * scale;
    ctx.drawImage(
      avatar,
      avatarX + (avatarSize - dw) / 2,
      avatarY + (avatarSize - dh) / 2,
      dw,
      dh,
    );
  } else {
    ctx.fillStyle = "rgba(255,255,255,0.18)";
    ctx.fillRect(avatarX, avatarY, avatarSize, avatarSize);
    ctx.fillStyle = "#ffffff";
    ctx.font = "600 28px system-ui, sans-serif";
    ctx.fillText(mark, avatarX + avatarSize / 2, avatarY + avatarSize / 2 + 2);
  }
  ctx.restore();

  // Avatar ring
  ctx.beginPath();
  ctx.arc(
    avatarX + avatarSize / 2,
    avatarY + avatarSize / 2,
    avatarSize / 2 + 3,
    0,
    Math.PI * 2,
  );
  ctx.strokeStyle = "rgba(255,255,255,0.35)";
  ctx.lineWidth = 6;
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#ffffff";
  ctx.font = "700 54px system-ui, sans-serif";
  ctx.fillText("My birthday!", 56, 260);

  ctx.fillStyle = "rgba(255,255,255,0.55)";
  ctx.font = "400 28px system-ui, sans-serif";
  ctx.fillText(dateLabel, 56, 310);

  const ageText =
    age != null ? `${age} years old` : "another year";
  const lines = [
    { parts: [
      { text: `Today ${firstName} turned `, color: "rgba(255,255,255,0.55)" },
      { text: ageText, color: "#ffffff", bold: true },
      { text: " and LAPS is ", color: "rgba(255,255,255,0.55)" },
      { text: "celebrating", color: "#E8A317", bold: true },
      { text: " with you.", color: "rgba(255,255,255,0.55)" },
    ]},
    { parts: [
      { text: "Hope you have a ", color: "rgba(255,255,255,0.55)" },
      { text: "great day!", color: "#ffffff", bold: true },
    ]},
  ];

  let y = 420;
  for (const line of lines) {
    let x = 56;
    const maxWidth = width - 112;
    for (const part of line.parts) {
      ctx.font = `${part.bold ? "700" : "400"} 30px system-ui, sans-serif`;
      ctx.fillStyle = part.color;
      const words = part.text.split(/(\s+)/);
      for (const word of words) {
        const w = ctx.measureText(word).width;
        if (x + w > 56 + maxWidth && word.trim()) {
          x = 56;
          y += 44;
        }
        ctx.fillText(word, x, y);
        x += w;
      }
    }
    y += 72;
  }

  ctx.fillStyle = "rgba(255,255,255,0.4)";
  ctx.font = "600 18px system-ui, sans-serif";
  ctx.fillText(
    "LEAD CITY ASSOCIATION OF PHYSIOTHERAPY STUDENTS",
    56,
    height - 72,
  );

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob((b) => resolve(b), "image/png"),
  );
  if (!blob) throw new Error("Could not export postcard");

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || "laps";
  link.href = url;
  link.download = `laps-birthday-${slug}.png`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export default function BirthdayPostcard({
  userId,
  name,
  image,
  birthday,
  className,
}: {
  userId: string;
  name: string;
  image?: string | null;
  birthday?: string | null;
  className?: string;
}) {
  const [dismissed, setDismissed] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!userId || !isBirthdayToday(birthday)) {
      setDismissed(true);
      return;
    }
    try {
      setDismissed(
        window.localStorage.getItem(birthdayDismissKey(userId)) === "1",
      );
    } catch {
      setDismissed(false);
    }
  }, [userId, birthday]);

  if (!isBirthdayToday(birthday) || dismissed) return null;

  const age = ageFromBirthday(birthday);
  const dateLabel = formatBirthdayLabel(birthday) || "Today";
  const firstName = name.split(/\s+/).filter(Boolean)[0] || "friend";
  const mark = initials(name) || "LC";

  const dismiss = () => {
    try {
      window.localStorage.setItem(birthdayDismissKey(userId), "1");
    } catch {
      /* ignore */
    }
    setDismissed(true);
  };

  const save = async () => {
    if (saving) return;
    setSaving(true);
    try {
      await downloadPostcardPng({
        name,
        image,
        age,
        dateLabel,
        firstName,
        mark,
      });
      toast.success("Postcard saved");
    } catch {
      toast.error("Could not save postcard");
    } finally {
      setSaving(false);
    }
  };

  return (
    <article
      className={cn(
        "laps-birthday relative overflow-hidden rounded-[28px] border border-white/10 bg-[linear-gradient(155deg,#0e1a33_0%,#012360_55%,#0d357d_100%)] p-5 text-white shadow-[0_22px_48px_-24px_rgba(1,35,96,0.65)] sm:p-6",
        className,
      )}
      aria-label="Happy birthday from LAPS"
    >
      <style>{`
        .laps-birthday {
          animation: laps-birthday-bounce 720ms cubic-bezier(0.34, 1.56, 0.64, 1) both;
        }
        @keyframes laps-birthday-bounce {
          0% { opacity: 0; transform: translateY(22px) scale(0.94); }
          58% { opacity: 1; transform: translateY(-6px) scale(1.02); }
          78% { transform: translateY(2px) scale(0.995); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        @media (prefers-reduced-motion: reduce) {
          .laps-birthday { animation: none !important; }
        }
      `}</style>

      <button
        type="button"
        onClick={dismiss}
        className="absolute right-3 top-3 z-10 flex size-8 items-center justify-center rounded-full bg-[#c9d7ec] text-[#012360] transition hover:bg-[#b7c9e3]"
        aria-label="Dismiss birthday card"
      >
        <X className="size-3.5" strokeWidth={2.5} />
      </button>

      <div className="flex items-start justify-between gap-3 pr-8">
        <span className="flex size-11 items-center justify-center rounded-2xl bg-white/10 text-[#E8A317]">
          <Cake className="size-5" strokeWidth={1.75} />
        </span>
        <Avatar className="size-12 ring-2 ring-white/35">
          <AvatarImage
            src={image || undefined}
            alt={name}
            className="object-cover"
          />
          <AvatarFallback className="bg-white/15 text-xs font-semibold text-white">
            {mark}
          </AvatarFallback>
        </Avatar>
      </div>

      <div className="mt-5">
        <p className="text-lg font-semibold tracking-tight sm:text-xl">
          My birthday!
        </p>
        <p className="mt-0.5 text-sm text-white/55">{dateLabel}</p>
      </div>

      <div className="mt-6 space-y-4 text-[15px] leading-relaxed sm:text-base">
        <p className="text-white/55">
          Today {firstName} turned{" "}
          {age != null ? (
            <span className="font-semibold text-white">
              {age} years old
            </span>
          ) : (
            <span className="font-semibold text-white">another year</span>
          )}{" "}
          and LAPS is{" "}
          <span className="font-semibold text-[#E8A317]">celebrating</span>{" "}
          with you.
        </p>
        <p className="text-white/55">
          Hope you have a{" "}
          <span className="font-semibold text-white">great day!</span>
        </p>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/40">
          Lead City Association of Physiotherapy Students
        </p>
        <button
          type="button"
          onClick={save}
          disabled={saving}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#E8A317] px-3.5 py-2 text-xs font-semibold text-[#012360] transition hover:bg-[#f0b33a] disabled:opacity-60"
        >
          <Download className="size-3.5" strokeWidth={2.25} />
          {saving ? "Saving…" : "Save postcard"}
        </button>
      </div>
    </article>
  );
}
