import { Input } from "@/components/ui/input";
import { SearchIcon } from "lucide-react";
import { cn } from "@/lib/utils";

const GlobalSearch = ({
  search,
  setSearch,
  title,
  className,
}: {
  search: string;
  setSearch: (search: string) => void;
  title: string;
  className?: string;
}) => {
  const placeholder = title.toLowerCase().startsWith("search")
    ? title
    : `Search ${title}…`;

  return (
    <div className={cn("relative w-full", className)}>
      <SearchIcon className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        placeholder={placeholder}
        className="h-12 w-full rounded-2xl border-black/8 bg-background pl-11 pr-4 text-sm shadow-none dark:border-white/10"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
    </div>
  );
};

export default GlobalSearch;
