import { useState } from "react";
import { Link } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { Bookmark, BookOpen, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { listResources } from "@/lib/api";
import { ACADEMIC_LEVELS, queryError } from "@/components/laps/format";
import { DashCard, DashPage, PageHeader } from "@/components/dashboard/shell";

export function meta() {
  return [{ title: "Learning · LAPS" }];
}

export default function StudentLearning() {
  const [q, setQ] = useState("");
  const [level, setLevel] = useState("all");
  const [bookmarked, setBookmarked] = useState(false);
  const resources = useQuery({
    queryKey: ["resources", q, level, bookmarked],
    queryFn: () =>
      listResources({
        q: q || undefined,
        level: level === "all" ? undefined : level,
        bookmarked,
      }),
  });

  return (
    <DashPage>
      <PageHeader
        title="Learning library"
        subtitle="Filter by level, search titles, or show bookmarks."
      />

      <DashCard className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={q}
            onChange={(event) => setQ(event.target.value)}
            placeholder="Search titles"
            className="rounded-full border-black/5 bg-white/80 pl-9 dark:border-white/10 dark:bg-white/5"
          />
        </div>
        <Select value={level} onValueChange={setLevel}>
          <SelectTrigger className="rounded-full sm:w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All levels</SelectItem>
            {ACADEMIC_LEVELS.map((item) => (
              <SelectItem key={item} value={item}>
                {item}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button
          variant={bookmarked ? "default" : "outline"}
          className="rounded-full"
          onClick={() => setBookmarked((value) => !value)}
        >
          <Bookmark className="mr-1.5 size-3.5" />
          Bookmarks
        </Button>
      </DashCard>

      {resources.isError && (
        <p className="text-sm text-destructive">{queryError(resources.error)}</p>
      )}

      <div className="grid gap-3">
        {(resources.data ?? []).map((resource) => (
          <Link key={resource._id} to={`/app/learning/${resource._id}`}>
            <DashCard className="flex items-start justify-between gap-3 hover:bg-white/90 dark:hover:bg-white/5">
              <div className="flex gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-primary/8 text-primary">
                  <BookOpen className="size-4" />
                </span>
                <div>
                  <p className="font-semibold">{resource.title}</p>
                  <p className="text-sm text-muted-foreground">
                    {[resource.courseCode, resource.subject, resource.academicLevel]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </div>
              </div>
              {resource.bookmarked && (
                <Badge variant="secondary" className="rounded-full">
                  Saved
                </Badge>
              )}
            </DashCard>
          </Link>
        ))}
        {resources.isSuccess && resources.data.length === 0 && (
          <DashCard>
            <p className="py-6 text-center text-sm text-muted-foreground">
              No resources match that filter.
            </p>
          </DashCard>
        )}
      </div>
    </DashPage>
  );
}
