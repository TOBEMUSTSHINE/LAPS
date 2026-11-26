import { Link, useParams } from "react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getResource, toggleResourceBookmark } from "@/lib/api";
import { queryError } from "@/components/laps/format";
import { DashCard, DashPage } from "@/components/dashboard/shell";

export function meta() {
  return [{ title: "Resource · LAPS" }];
}

export default function LearningDetail() {
  const { id = "" } = useParams();
  const client = useQueryClient();
  const resource = useQuery({
    queryKey: ["resource", id],
    queryFn: () => getResource(id),
    enabled: Boolean(id),
  });
  const bookmark = useMutation({
    mutationFn: () => toggleResourceBookmark(id),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ["resource", id] });
      client.invalidateQueries({ queryKey: ["resources"] });
    },
    onError: (error) => toast.error(queryError(error)),
  });

  if (resource.isLoading) {
    return <p className="text-sm text-muted-foreground">Loading resource…</p>;
  }
  if (resource.isError) {
    return <p className="text-sm text-destructive">{queryError(resource.error)}</p>;
  }
  const item = resource.data!;

  return (
    <DashPage>
      <Link to="/app/learning" className="text-sm font-medium text-primary">
        Back to library
      </Link>
      <DashCard>
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">{item.title}</h1>
            <p className="text-sm text-muted-foreground">
              {[item.courseCode, item.subject, item.academicLevel]
                .filter(Boolean)
                .join(" · ")}
            </p>
          </div>
          <Button
            variant="outline"
            className="rounded-full"
            onClick={() => bookmark.mutate()}
            disabled={bookmark.isPending}
          >
            {item.bookmarked ? "Remove bookmark" : "Bookmark"}
          </Button>
        </div>
        <div className="mb-4 flex gap-2">
          <Badge variant="secondary" className="rounded-full">
            {item.visibility}
          </Badge>
          {item.fileType && (
            <Badge variant="outline" className="rounded-full">
              {item.fileType}
            </Badge>
          )}
        </div>
        <p className="mb-4 whitespace-pre-wrap text-sm">
          {item.description || "No description."}
        </p>
        {item.fileUrl ? (
          <Button asChild className="rounded-full">
            <a href={item.fileUrl} target="_blank" rel="noreferrer">
              Open file
            </a>
          </Button>
        ) : (
          <p className="text-sm text-muted-foreground">No file is attached.</p>
        )}
      </DashCard>
    </DashPage>
  );
}
