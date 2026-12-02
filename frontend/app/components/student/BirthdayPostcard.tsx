import { useEffect, useMemo, useState } from "react";
import { Download, X } from "lucide-react";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  ageFromBirthday,
  birthdayDismissKey,
  birthdayWishForCelebrant,
  formatBirthdayLabel,
  isBirthdayToday,
} from "@/lib/birthday";
import { cn } from "@/lib/utils";

const PROP = {
  balloons: "/birthday/balloons.png",
  balloon: "/birthday/balloon.png",
  cake: "/birthday/cake.png",
  gift: "/birthday/gift.png",
} as const;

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

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
) {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
) {
  const lines = wrapLines(ctx, text, maxWidth);
  let cursorY = y;
  for (const line of lines) {
    ctx.fillText(line, x, cursorY);
    cursorY += lineHeight;
  }
  return cursorY;
}

function wrapTextStroke(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
) {
  const lines = wrapLines(ctx, text, maxWidth);
  let cursorY = y;
  for (const line of lines) {
    ctx.strokeText(line, x, cursorY);
    cursorY += lineHeight;
  }
  return cursorY;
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

function drawProp(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | null,
  x: number,
  y: number,
  size: number,
  rotateDeg = 0,
) {
  if (!img) return;
  const scale = size / Math.max(img.width, img.height);
  const dw = img.width * scale;
  const dh = img.height * scale;
  ctx.save();
  ctx.translate(x + dw / 2, y + dh / 2);
  ctx.rotate((rotateDeg * Math.PI) / 180);
  ctx.drawImage(img, -dw / 2, -dh / 2, dw, dh);
  ctx.restore();
}

async function downloadPostcardPng({
  name,
  image,
  age,
  dateLabel,
  firstName,
  mark,
  wish,
}: {
  name: string;
  image?: string | null;
  age: number | null;
  dateLabel: string;
  firstName: string;
  mark: string;
  wish: string;
}) {
  const width = 900;
  const height = 1280;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");

  const [balloonsImg, balloonImg, cakeImg, giftImg, avatar] =
    await Promise.all([
      loadImage(PROP.balloons),
      loadImage(PROP.balloon),
      loadImage(PROP.cake),
      loadImage(PROP.gift),
      image ? loadImage(image) : Promise.resolve(null),
    ]);

  roundRect(ctx, 0, 0, width, height, 48);
  ctx.fillStyle = "#071a3d";
  ctx.fill();

  // Light sky only behind the portrait — ends above the headline so white type stays crisp
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(width, 0);
  ctx.lineTo(width, 470);
  ctx.lineTo(0, 530);
  ctx.closePath();
  const sky = ctx.createLinearGradient(0, 0, width, 500);
  sky.addColorStop(0, "#eef4fb");
  sky.addColorStop(0.5, "#d8e5f6");
  sky.addColorStop(1, "#b9cdea");
  ctx.fillStyle = sky;
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0, 510);
  ctx.lineTo(width, 450);
  ctx.lineTo(width, 474);
  ctx.lineTo(0, 534);
  ctx.closePath();
  ctx.fillStyle = "#E8A317";
  ctx.fill();
  ctx.restore();

  // Confetti flecks (portrait zone only)
  for (let i = 0; i < 40; i += 1) {
    const x = 30 + ((i * 89) % (width - 60));
    const y = 30 + ((i * 47) % 420);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(((i * 29) % 100) * (Math.PI / 180));
    ctx.fillStyle =
      i % 3 === 0 ? "#E8A317" : i % 3 === 1 ? "#012360" : "rgba(255,255,255,0.9)";
    ctx.fillRect(-2.5, -5, 5, 11);
    ctx.restore();
  }

  // Real props around the portrait (kept clear of the headline)
  drawProp(ctx, balloonsImg, 18, 40, 200, -8);
  drawProp(ctx, giftImg, 690, 60, 160, 10);
  drawProp(ctx, balloonImg, 740, 280, 110, 6);
  drawProp(ctx, cakeImg, 28, 300, 145, -4);

  const avatarSize = 340;
  const avatarX = (width - avatarSize) / 2 + 10;
  const avatarY = 110;
  ctx.save();
  ctx.shadowColor = "rgba(1,35,96,0.4)";
  ctx.shadowBlur = 42;
  ctx.shadowOffsetY = 16;
  ctx.beginPath();
  ctx.arc(
    avatarX + avatarSize / 2,
    avatarY + avatarSize / 2,
    avatarSize / 2,
    0,
    Math.PI * 2,
  );
  ctx.closePath();
  ctx.fillStyle = "#0d357d";
  ctx.fill();
  ctx.clip();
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
    ctx.fillStyle = "#ffffff";
    ctx.font = "700 92px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(mark, avatarX + avatarSize / 2, avatarY + avatarSize / 2 + 4);
  }
  ctx.restore();

  ctx.beginPath();
  ctx.arc(
    avatarX + avatarSize / 2,
    avatarY + avatarSize / 2,
    avatarSize / 2 + 12,
    -0.4 * Math.PI,
    0.9 * Math.PI,
  );
  ctx.strokeStyle = "#E8A317";
  ctx.lineWidth = 10;
  ctx.lineCap = "round";
  ctx.stroke();

  // Solid navy headline band — guarantees contrast for the wish title
  const bandY = 548;
  const bandH = 230;
  ctx.fillStyle = "#071a3d";
  ctx.fillRect(0, bandY, width, bandH);

  const softGlow = ctx.createLinearGradient(0, bandY, 0, bandY + 48);
  softGlow.addColorStop(0, "rgba(13,53,125,0)");
  softGlow.addColorStop(1, "rgba(13,53,125,0.55)");
  ctx.fillStyle = softGlow;
  ctx.fillRect(0, bandY, width, 48);

  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#E8A317";
  ctx.font = "700 16px system-ui, sans-serif";
  ctx.fillText("C E L E B R A T I N G   T O D A Y", width / 2, bandY + 42);

  // High-contrast title: dark outline + bright fill
  const title = "LAPS wishes you a Happy Birthday!";
  const titleX = width / 2;
  const titleY = bandY + 92;
  const titleMax = width - 88;
  const titleLh = 52;
  ctx.font = "800 44px system-ui, sans-serif";
  ctx.lineJoin = "round";
  ctx.miterLimit = 2;
  ctx.strokeStyle = "rgba(1,35,96,0.95)";
  ctx.lineWidth = 10;
  wrapTextStroke(ctx, title, titleX, titleY, titleMax, titleLh);
  ctx.fillStyle = "#ffffff";
  wrapText(ctx, title, titleX, titleY, titleMax, titleLh);

  ctx.fillStyle = "#E8A317";
  ctx.font = "700 22px system-ui, sans-serif";
  ctx.fillText(
    `${firstName.toUpperCase()}  ·  ${dateLabel.toUpperCase()}`,
    width / 2,
    bandY + 188,
  );

  ctx.fillStyle = "rgba(255,255,255,0.72)";
  ctx.font = "600 17px system-ui, sans-serif";
  ctx.fillText(
    age != null ? `${age} YEARS YOUNG` : "ANOTHER BEAUTIFUL YEAR",
    width / 2,
    bandY + 218,
  );

  roundRect(ctx, 52, 810, width - 104, 320, 28);
  ctx.fillStyle = "rgba(255,255,255,0.1)";
  ctx.fill();
  ctx.strokeStyle = "rgba(232,163,23,0.4)";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(52, 810);
  ctx.lineTo(136, 810);
  ctx.lineTo(52, 894);
  ctx.closePath();
  ctx.fillStyle = "#E8A317";
  ctx.fill();

  ctx.fillStyle = "#ffffff";
  ctx.font = "600 25px system-ui, sans-serif";
  ctx.textAlign = "left";
  wrapText(ctx, wish, 84, 878, width - 168, 38);

  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(255,255,255,0.4)";
  ctx.font = "700 13px system-ui, sans-serif";
  ctx.fillText(
    "LEAD CITY ASSOCIATION OF PHYSIOTHERAPY STUDENTS",
    width / 2,
    height - 42,
  );

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob((b) => resolve(b), "image/png"),
  );
  if (!blob) throw new Error("Could not export postcard");

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const slug =
    name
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

const CONFETTI = Array.from({ length: 34 }, (_, i) => ({
  id: i,
  left: `${2 + ((i * 17) % 96)}%`,
  delay: `${-((i * 0.41) % 4.5)}s`,
  duration: `${3.4 + (i % 7) * 0.5}s`,
  color:
    i % 4 === 0
      ? "#E8A317"
      : i % 4 === 1
        ? "#012360"
        : i % 4 === 2
          ? "#ffffff"
          : "#8fb0dc",
  size: 5 + (i % 5) * 2,
  drift: `${(i % 2 === 0 ? 1 : -1) * (10 + (i % 8) * 5)}px`,
  round: i % 3 === 0,
}));

const FLOAT_PROPS = [
  {
    src: PROP.balloons,
    className:
      "laps-bday-prop left-[-6%] top-[4%] w-[38%] max-w-[168px] sm:left-[-2%] sm:w-[34%] sm:max-w-[190px]",
    delay: "0s",
    duration: "5.4s",
    alt: "Balloons",
  },
  {
    src: PROP.gift,
    className:
      "laps-bday-prop right-[-4%] top-[6%] w-[28%] max-w-[120px] sm:right-[-1%] sm:w-[26%] sm:max-w-[138px]",
    delay: "-1.2s",
    duration: "4.8s",
    alt: "Gift box",
  },
  {
    src: PROP.balloon,
    className:
      "laps-bday-prop right-[2%] top-[36%] w-[18%] max-w-[78px] sm:right-[4%] sm:w-[16%] sm:max-w-[88px]",
    delay: "-2.4s",
    duration: "5.8s",
    alt: "Balloon",
  },
  {
    src: PROP.cake,
    className:
      "laps-bday-prop left-[-2%] top-[38%] w-[26%] max-w-[112px] sm:left-[1%] sm:w-[24%] sm:max-w-[128px]",
    delay: "-0.7s",
    duration: "5.1s",
    alt: "Birthday cake",
  },
] as const;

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

  const wish = useMemo(
    () => birthdayWishForCelebrant(userId, name),
    [userId, name],
  );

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
        wish,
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
        "laps-birthday relative overflow-hidden rounded-[1.75rem] border border-white/10 bg-[#071a3d] text-white shadow-[0_32px_64px_-28px_rgba(1,35,96,0.7)]",
        className,
      )}
      aria-label="Happy birthday from LAPS"
    >
      <style>{`
        .laps-birthday {
          animation: laps-bday-in 700ms cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        @keyframes laps-bday-in {
          from { opacity: 0; transform: translateY(18px) rotate(-0.4deg); }
          to { opacity: 1; transform: translateY(0) rotate(0); }
        }
        .laps-bday-sky {
          position: absolute;
          inset: 0 0 auto 0;
          height: 58%;
          background: linear-gradient(135deg, #eef4fb 0%, #d4e2f4 55%, #b8cce8 100%);
          clip-path: polygon(0 0, 100% 0, 100% 72%, 0 100%);
        }
        .laps-bday-blade {
          position: absolute;
          left: 0;
          right: 0;
          top: 48%;
          height: 14px;
          background: #E8A317;
          transform: skewY(-6deg);
          transform-origin: left center;
          z-index: 2;
          box-shadow: 0 0 32px rgba(232,163,23,0.35);
        }
        .laps-bday-confetti {
          position: absolute;
          top: -16px;
          z-index: 8;
          pointer-events: none;
          animation: laps-confetti-loop linear infinite;
        }
        @keyframes laps-confetti-loop {
          0% { opacity: 0; transform: translate3d(0, -8px, 0) rotate(0deg); }
          8% { opacity: 1; }
          90% { opacity: 0.85; }
          100% { opacity: 0; transform: translate3d(var(--dx), 520px, 0) rotate(720deg); }
        }
        .laps-bday-prop {
          position: absolute;
          z-index: 5;
          pointer-events: none;
          user-select: none;
          filter: drop-shadow(0 14px 22px rgba(1,35,96,0.28));
          animation: laps-prop-float ease-in-out infinite;
        }
        @keyframes laps-prop-float {
          0%, 100% { transform: translate3d(0, 0, 0) rotate(-2deg); }
          50% { transform: translate3d(4px, -12px, 0) rotate(3deg); }
        }
        .laps-bday-photo {
          animation: laps-photo-rise 900ms cubic-bezier(0.22, 1, 0.36, 1) both;
          animation-delay: 80ms;
        }
        @keyframes laps-photo-rise {
          from { opacity: 0; transform: translateY(28px) scale(0.92); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        .laps-bday-ring {
          animation: laps-ring-spin 14s linear infinite;
        }
        @keyframes laps-ring-spin {
          to { transform: rotate(360deg); }
        }
        @media (prefers-reduced-motion: reduce) {
          .laps-birthday,
          .laps-bday-confetti,
          .laps-bday-prop,
          .laps-bday-photo,
          .laps-bday-ring { animation: none !important; opacity: 1 !important; }
        }
      `}</style>

      <div className="laps-bday-sky" aria-hidden />
      <div className="laps-bday-blade" aria-hidden />

      {CONFETTI.map((piece) => (
        <span
          key={piece.id}
          className="laps-bday-confetti"
          style={{
            left: piece.left,
            width: piece.size,
            height: piece.round ? piece.size : piece.size * 1.35,
            borderRadius: piece.round ? "999px" : "1.5px",
            background: piece.color,
            animationDelay: piece.delay,
            animationDuration: piece.duration,
            ["--dx" as string]: piece.drift,
          }}
        />
      ))}

      {FLOAT_PROPS.map((prop) => (
        <img
          key={prop.src}
          src={prop.src}
          alt=""
          aria-hidden
          draggable={false}
          className={prop.className}
          style={{
            animationDelay: prop.delay,
            animationDuration: prop.duration,
          }}
        />
      ))}

      <button
        type="button"
        onClick={dismiss}
        className="absolute right-3 top-3 z-20 flex size-8 items-center justify-center rounded-full border border-[#012360]/15 bg-white/80 text-[#012360] backdrop-blur-sm transition hover:bg-white"
        aria-label="Dismiss birthday card"
      >
        <X className="size-3.5" strokeWidth={2.5} />
      </button>

      <div
        aria-hidden
        className="pointer-events-none absolute bottom-[18%] left-2 z-10 hidden sm:block"
        style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}
      >
        <span className="text-[9px] font-bold tracking-[0.42em] text-white/25">
          LAPS · BIRTHDAY
        </span>
      </div>

      <div className="relative z-10 flex flex-col px-5 pb-5 pt-6 sm:px-6">
        <div className="laps-bday-photo relative mx-auto mt-2 w-fit translate-x-1 sm:translate-x-2">
          <div
            className="laps-bday-ring absolute -inset-[10px] rounded-full"
            style={{
              background:
                "conic-gradient(from 120deg, #E8A317 0deg, transparent 90deg, #012360 180deg, transparent 270deg, #E8A317 360deg)",
              mask: "radial-gradient(farthest-side, transparent calc(100% - 3px), #000 calc(100% - 2px))",
              WebkitMask:
                "radial-gradient(farthest-side, transparent calc(100% - 3px), #000 calc(100% - 2px))",
            }}
            aria-hidden
          />
          <Avatar className="relative size-40 shadow-[0_28px_48px_-16px_rgba(1,35,96,0.55)] ring-[5px] ring-white sm:size-48">
            <AvatarImage
              src={image || undefined}
              alt={name}
              className="object-cover"
            />
            <AvatarFallback className="bg-[#0d357d] text-3xl font-bold text-white sm:text-4xl">
              {mark}
            </AvatarFallback>
          </Avatar>
          {age != null ? (
            <span className="absolute -right-1 bottom-3 rounded-full bg-[#E8A317] px-2.5 py-1 text-[10px] font-bold tracking-wide text-[#012360] shadow-md sm:bottom-4">
              {age}
            </span>
          ) : null}
        </div>

        <div className="mt-7 text-center">
          <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#E8A317]">
            Celebrating today
          </p>
          <h2 className="mx-auto mt-2 max-w-[17.5rem] font-display text-[1.4rem] font-bold leading-[1.15] tracking-tight text-white sm:max-w-md sm:text-[1.65rem]">
            LAPS wishes you a Happy Birthday!
          </h2>
          <p className="mt-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#E8A317]/90">
            {firstName} · {dateLabel}
          </p>
        </div>

        <div className="relative mt-6 overflow-hidden rounded-2xl border border-[#E8A317]/30 bg-white/[0.07] px-4 py-4 backdrop-blur-md sm:px-5 sm:py-5">
          <span
            aria-hidden
            className="absolute left-0 top-0 h-0 w-0 border-b-[36px] border-l-[36px] border-b-transparent border-l-[#E8A317]"
          />
          <p className="relative text-[13.5px] leading-relaxed text-white/90 sm:text-[14.5px]">
            {wish}
          </p>
        </div>

        <div className="mt-5 flex items-center justify-between gap-3">
          <p className="max-w-[11rem] text-left text-[9px] font-semibold uppercase tracking-[0.16em] text-white/35 sm:max-w-[16rem]">
            Lead City Association of Physiotherapy Students
          </p>
          <button
            type="button"
            onClick={save}
            disabled={saving}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#E8A317] px-3.5 py-2 text-xs font-semibold text-[#012360] transition hover:bg-[#f0b33a] disabled:opacity-60"
          >
            <Download className="size-3.5" strokeWidth={2.25} />
            {saving ? "Saving…" : "Save postcard"}
          </button>
        </div>
      </div>
    </article>
  );
}
