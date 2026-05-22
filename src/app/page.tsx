"use client";

import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { useRouter } from "next/navigation";

import { formatHeaderDate } from "@/lib/date";
import { PILLARS } from "@/lib/pillars";
import { PageTransition } from "@/components/motion/PageTransition";
import { PillarCard } from "@/components/pillars/PillarCard";
import { useMemo, useCallback } from "react";
import { useTasksStore, tasksForPillar } from "@/store/tasksStore";
import type { PillarId } from "@/lib/pillars";

export default function HomePage() {
  return (
    <PageTransition>
      <HomeScreen />
    </PageTransition>
  );
}

function HomeScreen() {
  const router = useRouter();
  const tasks = useTasksStore((s) => s.tasks);
  const profileUrl = useTasksStore((s) => s.profileUrl);

  const openPillar = useCallback(
    (pillarId: PillarId) => router.push(`/pillar/${pillarId}`),
    [router]
  );

  const addTask = useCallback(
    (pillarId: PillarId) => router.push(`/pillar/${pillarId}/new`),
    [router]
  );

  const tasksByPillar = useMemo(() => {
    const map: Record<PillarId, ReturnType<typeof tasksForPillar>> = {
      spirit: [],
      fitness: [],
      finance: [],
      knowledge: [],
      relationships: [],
    };
    for (const p of PILLARS) map[p.id] = tasksForPillar(tasks, p.id);
    return map;
  }, [tasks]);

  return (
    <div className="flex min-h-dvh w-full flex-col items-center">
      <div className="w-full max-w-[430px] px-5 pb-10 pt-10">
        <div className="flex items-start justify-between">
          <div>
            <div className="text-[11px] font-semibold tracking-[0.22em] text-core-muted">
              {formatHeaderDate(new Date())}
            </div>
            <div className="mt-2 text-[44px] font-semibold leading-none tracking-[-0.04em] text-core-text">
              Core
            </div>
          </div>

          <div className="mt-1 flex items-center gap-3">
            <button
              type="button"
              className="grid h-10 w-10 place-items-center rounded-full bg-white/6 text-core-muted hover:bg-white/8"
              aria-label="Info"
            >
              <ArrowUpRight className="h-4.5 w-4.5" />
            </button>
            <div className="relative h-11 w-11 overflow-hidden rounded-full border border-white/10 bg-white/5">
              <Image
                src={profileUrl ?? "/profile.svg"}
                alt="Profile"
                fill
                sizes="44px"
                className="object-cover opacity-95"
                priority
              />
            </div>
          </div>
        </div>

        <div className="mt-7 space-y-4">
          {PILLARS.map((p) => (
            <PillarCard
              key={p.id}
              title={p.title}
              pillarId={p.id}
              tasks={tasksByPillar[p.id]}
              onOpenPillar={() => openPillar(p.id)}
              onAddTask={() => addTask(p.id)}
              data-testid={`pillar-card-${p.id}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
