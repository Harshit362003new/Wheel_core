"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";

import { formatHeaderDate } from "@/lib/date";
import { PILLARS, type PillarId } from "@/lib/pillars";
import { GlassCard } from "@/components/ui/GlassCard";
import { cn } from "@/lib/utils";

const PILLAR_IDS = new Set(PILLARS.map((p) => p.id));

export default function NewTaskPage() {
  const router = useRouter();
  const params = useParams<{ pillarId: string }>();
  const pillarId = params.pillarId as PillarId;
  const validPillar = PILLAR_IDS.has(pillarId);

  useEffect(() => {
    if (!validPillar) router.replace("/");
  }, [validPillar, router]);

  if (!validPillar) return null;

  return <NewTaskForm pillarId={pillarId} />;
}

function NewTaskForm({ pillarId }: { pillarId: PillarId }) {
  const pillar = PILLARS.find((p) => p.id === pillarId);
  const [task, setTask] = useState("");
  const [subTask, setSubTask] = useState("");

  const canContinue = useMemo(() => task.trim().length > 0, [task]);

  const detailsHref = useMemo(() => {
    const t = task.trim();
    const d = subTask.trim();
    const qs = new URLSearchParams({
      pillarId,
      title: t,
      description: d,
    });
    return `/details?${qs.toString()}`;
  }, [pillarId, task, subTask]);

  return (
    <div className="relative min-h-dvh w-full px-4 pt-10 pb-16">
      <div className="mx-auto w-full max-w-[430px]">
        <div className="text-center text-[11px] font-semibold tracking-[0.22em] text-core-muted">
          {formatHeaderDate(new Date())}
        </div>
        <div className="mt-2 text-center text-[44px] font-semibold leading-none tracking-[-0.04em] text-core-text">
          Core
        </div>
      </div>

      <div className="fixed inset-0 grid place-items-start px-4 pt-24">
        <GlassCard className="mx-auto w-full max-w-[420px] rounded-xl3 px-5 py-5">
          <div className="flex items-start justify-between">
            <div className="text-[16px] font-semibold text-core-text">New Task</div>
            <div className="text-[13px] font-semibold text-core-muted/60">
              {pillar?.title ?? ""}
            </div>
          </div>

          <div className="mt-4">
            <div className="text-[12px] font-medium text-core-muted">Task</div>
            <input
              data-testid="new-task-title"
              autoFocus
              value={task}
              onChange={(e) => setTask(e.target.value)}
              placeholder=""
              className={cn(
                "mt-2 w-full rounded-2xl border border-core-border bg-white/5 px-4 py-3",
                "text-[14px] font-medium text-core-text outline-none",
                "focus:border-core-orange/40 focus:ring-2 focus:ring-core-orange/15"
              )}
            />
          </div>

          <div className="mt-4">
            <div className="text-[12px] font-medium text-core-muted">Sub-task</div>
            <textarea
              value={subTask}
              onChange={(e) => setSubTask(e.target.value)}
              rows={3}
              className={cn(
                "mt-2 w-full resize-none rounded-2xl border border-core-border bg-white/5 px-4 py-3",
                "text-[14px] font-medium text-core-text/90 outline-none",
                "focus:border-core-orange/40 focus:ring-2 focus:ring-core-orange/15"
              )}
            />
          </div>

          <Link
            data-testid="new-task-details-link"
            href={detailsHref}
            aria-disabled={!canContinue}
            tabIndex={canContinue ? 0 : -1}
            className={cn(
              "mt-4 block w-full rounded-2xl border border-core-border bg-white/3 px-4 py-3",
              "text-center text-[14px] font-semibold",
              canContinue
                ? "text-core-muted hover:bg-white/6"
                : "pointer-events-none text-core-muted/40"
            )}
          >
            Details →
          </Link>

          <Link
            href={`/pillar/${pillarId}`}
            className="mt-3 block w-full rounded-2xl py-2 text-center text-[14px] font-semibold text-core-muted hover:bg-white/4"
          >
            Cancel
          </Link>
        </GlassCard>
      </div>
    </div>
  );
}
