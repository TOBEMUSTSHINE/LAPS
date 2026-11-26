import BrandLogo from "@/components/global/BrandLogo";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { DashCard } from "@/components/dashboard/shell";

export default function ProfileHeroCard({
  name,
  email,
  role,
  image,
  badge,
  delay = 0,
}: {
  name?: string;
  email?: string;
  role?: string;
  image?: string | null;
  badge?: string;
  delay?: number;
}) {
  return (
    <DashCard
      className="relative flex min-h-75 flex-col overflow-hidden bg-linear-to-br from-[#d9e4f7] via-[#e8eef9] to-[#f3e6ec] dark:from-[#1a2744] dark:via-[#152033] dark:to-[#2a1f2e]"
      delay={delay}
    >
      <div className="pointer-events-none absolute -right-10 -top-10 size-40 rounded-full bg-white/50 blur-2xl dark:bg-white/10" />
      <div className="pointer-events-none absolute -bottom-8 left-6 size-28 rounded-full bg-primary/10 blur-2xl" />

      <div className="relative mb-4 flex items-center justify-between">
        <BrandLogo size="sm" seal className="size-10 ring-2 ring-white/80" />
        {badge ? (
          <span className="rounded-full bg-white/85 px-3 py-1 text-[11px] font-semibold text-primary shadow-sm dark:bg-white/15 dark:text-foreground">
            {badge}
          </span>
        ) : null}
      </div>

      <Avatar className="relative size-36 rounded-[1.75rem] ring-4 ring-white/80 shadow-lg">
        <AvatarImage src={image || undefined} className="object-cover" />
        <AvatarFallback className="rounded-[1.75rem] bg-primary text-3xl text-primary-foreground">
          {(name || "L")
            .split(" ")
            .map((part) => part[0])
            .join("")
            .slice(0, 2)}
        </AvatarFallback>
      </Avatar>

      <div className="relative mt-auto pt-5">
        <p className="text-xl font-semibold tracking-tight text-foreground">
          {name}
        </p>
        <p className="text-sm capitalize text-muted-foreground">
          {role || "Executive"} · LAPS
        </p>
        <p className="mt-1 truncate text-xs text-muted-foreground">{email}</p>
      </div>
    </DashCard>
  );
}
