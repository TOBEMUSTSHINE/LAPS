import type { ComponentType, SVGProps } from "react";
import { NavLink } from "react-router";
import { BookOpen, Brain, LayoutGrid, MessageSquare, Trophy } from "lucide-react";
import { cn } from "@/lib/utils";

type TabIcon = ComponentType<
  SVGProps<SVGSVGElement> & { strokeWidth?: number | string }
>;

const tabs: {
  to: string;
  label: string;
  icon: TabIcon;
  end?: boolean;
}[] = [
  { to: "/app", label: "Home", icon: LayoutGrid, end: true },
  { to: "/app/learning", label: "Learn", icon: BookOpen },
  { to: "/app/ai-study", label: "AI", icon: Brain },
  { to: "/app/quizzes", label: "Quiz", icon: Trophy },
  { to: "/app/messages", label: "Chat", icon: MessageSquare },
];

/**
 * Floating watery-glass mobile tab bar.
 * Active tab expands into an icon + label pill; idle tabs stay icon-only.
 */
export default function StudentTabBar() {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-4 md:px-5">
      <nav
        className="student-tabbar pointer-events-auto flex w-auto max-w-[min(100%,28rem)] items-center gap-0.5 rounded-full p-1.5 sm:max-w-lg sm:gap-1 sm:p-2"
        aria-label="Primary"
      >
        {tabs.map((tab) => (
          <NavLink
            key={tab.to}
            to={tab.to}
            end={tab.end}
            prefetch="render"
            aria-label={tab.label}
            className={({ isActive }) =>
              cn("tabbar-item", isActive && "is-active")
            }
          >
            {({ isActive }) => (
              <>
                <tab.icon
                  className={cn(
                    "size-[1.15rem] shrink-0 transition-transform duration-300",
                    isActive && "scale-105",
                  )}
                  strokeWidth={isActive ? 2.25 : 1.75}
                  aria-hidden
                />
                <span
                  className={cn(
                    "tabbar-item-label",
                    isActive && "tabbar-item-label-open",
                  )}
                >
                  {tab.label}
                </span>
              </>
            )}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
