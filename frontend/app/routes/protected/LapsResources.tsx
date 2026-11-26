import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { createResource, deleteResource, listResources } from "@/lib/api";
import { ACADEMIC_LEVELS, queryError } from "@/components/laps/format";
import { DashPage, PageHeader } from "@/components/dashboard/shell";
import { cn } from "@/lib/utils";
import type { LearningResource } from "@/types";
import ResourceComposer, {
  EMPTY_RESOURCE_FORM,
  type ResourceForm,
} from "./laps-resources/ResourceComposer";
import ResourceFeature from "./laps-resources/ResourceFeature";
import ResourceListRail from "./laps-resources/ResourceListRail";
import ResourceStyles from "./laps-resources/ResourceStyles";

export function meta() {
  return [{ title: "Learning resources · LAPS" }];
}

const LEVEL_TABS = ["All", ...ACADEMIC_LEVELS] as const;

export default function LapsResources() {
  const client = useQueryClient();
  const resources = useQuery({
    queryKey: ["resources", "admin"],
    queryFn: () => listResources(),
  });
  const [form, setForm] = useState<ResourceForm>(EMPTY_RESOURCE_FORM);
  const [levelTab, setLevelTab] = useState<string>("All");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const rows = resources.data ?? [];
  const filtered = useMemo(() => {
    if (levelTab === "All") return rows;
    return rows.filter((row) => row.academicLevel === levelTab);
  }, [rows, levelTab]);

  useEffect(() => {
    if (filtered.length === 0) {
      setSelectedId(null);
      return;
    }
    if (!selectedId || !filtered.some((row) => row._id === selectedId)) {
      setSelectedId(filtered[0]._id);
    }
  }, [filtered, selectedId]);

  const selected: LearningResource | null =
    filtered.find((row) => row._id === selectedId) ?? null;
  const selectedIndex = selected
    ? filtered.findIndex((row) => row._id === selected._id)
    : 0;
  const withFile = rows.filter((row) => row.fileUrl).length;

  const refresh = () => client.invalidateQueries({ queryKey: ["resources"] });

  const create = useMutation({
    mutationFn: () =>
      createResource({ ...form, fileType: "pdf", visibility: "members" }),
    onSuccess: (created) => {
      toast.success("Resource published");
      setForm(EMPTY_RESOURCE_FORM);
      refresh();
      if (created?._id) setSelectedId(created._id);
    },
    onError: (error) => toast.error(queryError(error)),
  });

  const remove = useMutation({
    mutationFn: deleteResource,
    onSuccess: () => {
      toast.success("Resource removed");
      refresh();
    },
    onError: (error) => toast.error(queryError(error)),
  });

  return (
    <DashPage className="min-w-0">
      <ResourceStyles />
      <PageHeader
        title="Learning resources"
        subtitle="Curate physiotherapy PDFs by course, subject, and academic level for the LAPS library."
      />

      <div className="resource-rise flex w-full min-w-0 flex-wrap items-center gap-1 rounded-full bg-white p-1 shadow-[0_10px_28px_-20px_rgba(15,23,42,0.35)] dark:bg-card">
        {LEVEL_TABS.map((tab) => {
          const active = levelTab === tab;
          const short =
            tab === "All" ? "All" : tab.replace(" Level", "").trim();
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setLevelTab(tab)}
              className={cn(
                "rounded-full px-3.5 py-2 text-sm font-semibold transition duration-300",
                active
                  ? "bg-[#012360] text-white shadow-sm"
                  : "text-muted-foreground hover:bg-[#F4F6F9] hover:text-foreground dark:hover:bg-white/10",
              )}
            >
              {tab === "All" ? "All levels" : short}
              {active ? (
                <span className="ml-1.5 inline-block size-1.5 rounded-full bg-white/80" />
              ) : null}
            </button>
          );
        })}
      </div>

      {/* Soft bento — breathing gaps, no hairline rails */}
      <div className="resource-rise resource-rise-delay-1 grid min-w-0 gap-3 lg:grid-cols-12">
        <div className="min-w-0 space-y-3 lg:col-span-7 xl:col-span-8">
          <div className="rounded-3xl border border-black/4 bg-white p-4 shadow-[0_14px_32px_-22px_rgba(1,35,96,0.4)] dark:border-white/10 dark:bg-card sm:p-5">
            <ResourceFeature
              resource={selected}
              index={Math.max(selectedIndex, 0)}
              total={filtered.length}
              onDelete={(id) => {
                if (
                  window.confirm(
                    "Delete this learning resource? Students will lose access to the file.",
                  )
                ) {
                  remove.mutate(id);
                }
              }}
              deleting={remove.isPending}
              flush
            />
          </div>
          <div className="rounded-3xl border border-black/4 bg-white p-4 shadow-[0_14px_32px_-22px_rgba(1,35,96,0.4)] dark:border-white/10 dark:bg-card sm:p-5">
            <ResourceComposer
              form={form}
              setForm={setForm}
              pending={create.isPending}
              onSave={() => create.mutate()}
              flush
            />
          </div>
        </div>

        <div className="min-w-0 rounded-3xl border border-black/4 bg-white shadow-[0_14px_32px_-22px_rgba(1,35,96,0.4)] dark:border-white/10 dark:bg-card lg:col-span-5 xl:col-span-4">
          <ResourceListRail
            resources={filtered}
            selectedId={selectedId}
            onSelect={setSelectedId}
            total={rows.length}
            withFile={withFile}
            flush
          />
        </div>
      </div>
    </DashPage>
  );
}
