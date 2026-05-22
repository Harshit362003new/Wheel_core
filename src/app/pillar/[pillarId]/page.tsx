"use client";

import React, { useEffect, useMemo } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Plus } from "lucide-react";

import { PILLARS, type PillarId } from "@/lib/pillars";
import { GlassCard } from "@/components/ui/GlassCard";
import { cn } from "@/lib/utils";
import { useTasksStore } from "@/store/tasksStore";
import type { Task } from "@/types/task";

function deadlineKey(t: Task): number {
  if (!t.date) return Number.POSITIVE_INFINITY;
  const [y, m, d] = t.date.split("-").map(Number);
  const [hh, mm] = (t.time ?? "23:59").split(":").map(Number);
  return new Date(y, m - 1, d, hh, mm, 0, 0).getTime();
}

function formatDeadline(t: Task): string {
  if (!t.date && !t.time) return "";
  if (t.date && t.time) return `${t.date} • ${t.time}`;
  if (t.date) return `${t.date}`;
  return `${t.time ?? ""}`;
}

const PILLAR_IDS = new Set(PILLARS.map((p) => p.id));

export default function PillarTimelinePage() {
  const router = useRouter();
  const params = useParams<{ pillarId: string }>();
  const pillarId = params.pillarId as PillarId;
  const validPillar = PILLAR_IDS.has(pillarId);

  useEffect(() => {
    if (!validPillar) router.replace("/");
  }, [validPillar, router]);

  if (!validPillar) return null;

  return <PillarTimelineContent pillarId={pillarId} />;
}

function PillarTimelineContent({ pillarId }: { pillarId: PillarId }) {
  const pillar = PILLARS.find((p) => p.id === pillarId);
  const tasks = useTasksStore((s) => s.tasks);
  const pillarTasks = useMemo(() => {
    return tasks
      .filter((t) => t.pillar === pillarId)
      .slice()
      .sort((a, b) => deadlineKey(a) - deadlineKey(b));
  }, [tasks, pillarId]);

  return (
    <div className="min-h-dvh w-full px-5 pt-8 pb-16 flex justify-center">
      <div className="w-full max-w-[430px]">
        <div className="flex items-center justify-between text-core-muted">
          <Link href="/" className="text-[13px] font-medium hover:text-core-text">
            <span className="inline-flex items-center gap-1">
              <ArrowLeft className="h-4 w-4" /> Back
            </span>
          </Link>
          <div className="text-[14px] font-semibold text-core-text">{pillar?.title ?? "Pillar"}</div>
          <Link
            href={`/pillar/${pillarId}/new`}
            className="grid h-10 w-10 place-items-center rounded-full bg-white/6 text-core-muted hover:bg-white/8"
            aria-label="Add task"
          >
            <Plus className="h-5 w-5" />
          </Link>
        </div>

        <div className="mt-5">
          <GlassCard data-testid="pillar-timeline" className="rounded-xl3 px-5 py-5">
            <div className="text-[13px] font-semibold text-core-muted">Timeline</div>
            <div className="mt-4 space-y-2.5">
              {pillarTasks.length === 0 ? (
                <div className="rounded-xl2 bg-white/3 px-4 py-4 text-[13px] font-medium text-core-muted">
                  No tasks yet. Tap + to add your first one.
                </div>
              ) : (
                pillarTasks.map((t) => (
                  <div
                    key={t.id}
                    className={cn(
                      "rounded-xl2 bg-white/3 px-4 py-3",
                      "transition-colors hover:bg-white/5"
                    )}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="h-1.5 w-1.5 rounded-full bg-core-orange shadow-[0_0_18px_rgba(255,106,0,0.55)]" />
                          <div
                            className={cn(
                              "truncate text-[14px] font-semibold text-core-text",
                              t.completed && "opacity-60"
                            )}
                          >
                            {t.title}
                          </div>
                        </div>
                        {t.description ? (
                          <div className="mt-1 line-clamp-2 text-[12.5px] font-medium text-core-muted">
                            {t.description}
                          </div>
                        ) : null}
                      </div>
                      <div className="shrink-0 text-right text-[12px] font-semibold text-core-muted">
                        {formatDeadline(t)}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  );
}
