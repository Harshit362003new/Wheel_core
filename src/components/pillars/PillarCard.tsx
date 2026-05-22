"use client";

import React, { useMemo } from "react";
import { motion } from "framer-motion";
import { Plus } from "lucide-react";

import type { PillarId } from "@/lib/pillars";
import { cn } from "@/lib/utils";
import { GlassCard } from "@/components/ui/GlassCard";
import { ProgressRing } from "@/components/pillars/ProgressRing";
import { TaskItem } from "@/components/pillars/TaskItem";
import type { Task } from "@/types/task";

export function PillarCard({
  title,
  tasks,
  onOpenPillar,
  onAddTask,
  "data-testid": dataTestId,
}: {
  title: string;
  pillarId: PillarId;
  tasks: Task[];
  onOpenPillar: () => void;
  onAddTask: () => void;
  "data-testid"?: string;
}) {
  const { total, done } = useMemo(() => {
    const total = tasks.length;
    const done = tasks.filter((t) => t.completed).length;
    return { total, done };
  }, [tasks]);

  const progress = total === 0 ? 0 : done / total;

  return (
    <motion.div
      initial={{ opacity: 0, y: 18, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.35, ease: [0.2, 0.9, 0.2, 1] }}
      className="w-full"
    >
      <GlassCard
        data-testid={dataTestId}
        className={cn(
          "px-5 pt-5 pb-5",
          "transition-[box-shadow,transform] duration-200",
          "hover:shadow-[0_22px_70px_rgba(0,0,0,0.6)]"
        )}
      >
        <div className="flex items-start justify-between">
          <button type="button" onClick={onOpenPillar} className="text-left">
            <div className="text-[18px] font-semibold text-core-text">{title}</div>
          </button>
          <button
            type="button"
            onClick={onAddTask}
            className="grid h-9 w-9 place-items-center rounded-full bg-white/6 text-core-muted hover:bg-white/8"
            aria-label={`Add task to ${title}`}
          >
            <Plus className="h-4.5 w-4.5" />
          </button>
        </div>

        <button type="button" onClick={onOpenPillar} className="mt-4 w-full text-left">
          <div className="flex items-center gap-4">
            <ProgressRing value={progress} />
            <div className="text-[13px] font-medium text-core-muted">
              {done}/{total} tasks done
            </div>
          </div>
        </button>

        <button type="button" onClick={onOpenPillar} className="mt-4 w-full text-left">
          <div className="space-y-0.5">
            {tasks.slice(0, 4).map((t) => (
              <TaskItem key={t.id} title={t.title} time={t.time} muted={t.completed} />
            ))}
          </div>
        </button>

        {/* Intentionally no bottom CTA — add via + icon */}
      </GlassCard>
    </motion.div>
  );
}

