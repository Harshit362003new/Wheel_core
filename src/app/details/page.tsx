"use client";

import React, { Suspense, useCallback, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ToggleSwitch } from "@/components/ui/ToggleSwitch";
import { GlassCard } from "@/components/ui/GlassCard";
import { cn } from "@/lib/utils";
import { useSearchParams, useRouter } from "next/navigation";
import { ensureNotificationPermission } from "@/lib/reminders";
import { useTasksStore } from "@/store/tasksStore";
import type { PillarId } from "@/lib/pillars";

function isoDateLocal(d: Date): string {
  const yyyy = String(d.getFullYear());
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function weekdayShort(i: number) {
  return ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"][i]!;
}

export default function DetailsPage() {
  return (
    <Suspense fallback={<DetailsPageFallback />}>
      <DetailsPageContent />
    </Suspense>
  );
}

function DetailsPageFallback() {
  return (
    <div className="flex min-h-dvh w-full items-center justify-center text-core-muted">
      Loading…
    </div>
  );
}

function DetailsPageContent() {
  const router = useRouter();
  const sp = useSearchParams();
  const pillarId = (sp.get("pillarId") ?? "spirit") as PillarId;
  const title = sp.get("title") ?? "";
  const description = sp.get("description") ?? "";

  const createTask = useTasksStore((s) => s.createTask);

  const [dateEnabled, setDateEnabled] = useState(false);
  const [timeEnabled, setTimeEnabled] = useState(false);

  const [monthCursor, setMonthCursor] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const [hour, setHour] = useState(1);
  const [minute, setMinute] = useState(0);
  const [ampm, setAmpm] = useState<"AM" | "PM">("AM");

  const monthTitle = useMemo(() => {
    return monthCursor.toLocaleString(undefined, { month: "long", year: "numeric" });
  }, [monthCursor]);

  const grid = useMemo(() => {
    const year = monthCursor.getFullYear();
    const month = monthCursor.getMonth();
    const first = new Date(year, month, 1);
    const startDow = first.getDay(); // 0=Sun
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells: Array<{ day: number | null; iso: string | null }> = [];
    for (let i = 0; i < startDow; i++) cells.push({ day: null, iso: null });
    for (let d = 1; d <= daysInMonth; d++) {
      const iso = isoDateLocal(new Date(year, month, d));
      cells.push({ day: d, iso });
    }
    while (cells.length % 7 !== 0) cells.push({ day: null, iso: null });
    return cells;
  }, [monthCursor]);

  const selectedLabel = useMemo(() => {
    if (!selectedDate) return "Select date";
    const [y, m, d] = selectedDate.split("-").map(Number);
    const dt = new Date(y, m - 1, d);
    return dt.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric", year: "numeric" });
  }, [selectedDate]);

  const timeLabel = useMemo(() => {
    const hh = String(hour).padStart(2, "0");
    const mm = String(minute).padStart(2, "0");
    return `${hh}:${mm} ${ampm}`;
  }, [hour, minute, ampm]);

  const save = useCallback(async () => {
    const taskTitle = title.trim();
    if (!taskTitle) return;

    const date = dateEnabled ? selectedDate : null;
    // Convert to 24h HH:mm
    const h24 = ampm === "AM" ? (hour === 12 ? 0 : hour) : hour === 12 ? 12 : hour + 12;
    const time = timeEnabled ? `${String(h24).padStart(2, "0")}:${String(minute).padStart(2, "0")}` : null;

    if (time) {
      await ensureNotificationPermission();
    }

    createTask({
      title: taskTitle,
      description: description.trim() ? description.trim() : undefined,
      pillar: pillarId,
      date,
      time,
      reminderEnabled: !!time,
    });

    router.replace(`/pillar/${pillarId}`);
  }, [
    title,
    description,
    pillarId,
    dateEnabled,
    selectedDate,
    timeEnabled,
    ampm,
    hour,
    minute,
    createTask,
    router,
  ]);

  return (
    <div className="min-h-dvh w-full px-5 pt-8 pb-16 flex justify-center">
      <div className="w-full max-w-[430px]">
        <div className="flex items-center justify-between text-core-muted">
          <button
            onClick={() => router.back()}
            className="text-[13px] font-medium hover:text-core-text"
          >
            ← Back
          </button>
          <div className="text-[14px] font-semibold text-core-text">Details</div>
          <button
            type="button"
            data-testid="details-save"
            onClick={() => void save()}
            className="text-[13px] font-semibold text-core-orange"
          >
            Save
          </button>
        </div>

        <div className="mt-5">
          <GlassCard className="px-5 py-5 rounded-xl3">
            {/* DATE */}
            <div className="flex items-start justify-between">
              <div>
                <div className="text-[14px] font-semibold text-core-text">Date</div>
                <div className={cn("mt-1 text-[13px] font-medium", dateEnabled ? "text-core-orange" : "text-core-muted")}>
                  {dateEnabled ? selectedLabel : "Select date"}
                </div>
              </div>
              <ToggleSwitch
                data-testid="details-date-toggle"
                checked={dateEnabled}
                onCheckedChange={(v) => {
                  setDateEnabled(v);
                  if (!v) setSelectedDate(null);
                }}
              />
            </div>

            <div className="mt-5 rounded-xl2 border border-core-border bg-white/3 px-4 py-4">
              <div className="flex items-center justify-between">
                <button
                  className="rounded-full p-2 text-core-muted hover:bg-white/6"
                  onClick={() => setMonthCursor((d) => new Date(d.getFullYear(), d.getMonth() - 1, 1))}
                  aria-label="Previous month"
                >
                  <ChevronLeft className="h-4.5 w-4.5" />
                </button>
                <div className="text-[13px] font-semibold text-core-text">{monthTitle}</div>
                <button
                  className="rounded-full p-2 text-core-muted hover:bg-white/6"
                  onClick={() => setMonthCursor((d) => new Date(d.getFullYear(), d.getMonth() + 1, 1))}
                  aria-label="Next month"
                >
                  <ChevronRight className="h-4.5 w-4.5" />
                </button>
              </div>

              <div className="mt-3 grid grid-cols-7 gap-y-2 text-center">
                {Array.from({ length: 7 }).map((_, i) => (
                  <div key={i} className="text-[10.5px] font-semibold tracking-[0.16em] text-core-muted/90">
                    {weekdayShort(i)}
                  </div>
                ))}

                {grid.map((c, idx) => {
                  const isSelected = !!c.iso && c.iso === selectedDate;
                  return (
                    <button
                      key={idx}
                      type="button"
                      data-testid={c.iso ? `calendar-day-${c.iso}` : undefined}
                      disabled={!dateEnabled || !c.iso}
                      onClick={() => c.iso && setSelectedDate(c.iso)}
                      className={cn(
                        "h-9 w-9 mx-auto rounded-full text-[13px] font-semibold",
                        !c.day ? "opacity-0 pointer-events-none" : "text-core-muted hover:bg-white/5",
                        dateEnabled && isSelected && "bg-core-orange text-black shadow-glow"
                      )}
                    >
                      {c.day ?? ""}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* TIME */}
            <div className="mt-6 flex items-start justify-between">
              <div>
                <div className="text-[14px] font-semibold text-core-text">Time</div>
                <div className={cn("mt-1 text-[13px] font-medium", timeEnabled ? "text-core-orange" : "text-core-muted")}>
                  {timeEnabled ? timeLabel : ""}
                </div>
              </div>
              <ToggleSwitch
                data-testid="details-time-toggle"
                checked={timeEnabled}
                onCheckedChange={setTimeEnabled}
              />
            </div>

            <div className={cn("mt-4 overflow-hidden rounded-xl2 border border-core-border bg-white/3", !timeEnabled && "opacity-45")}>
              <div className="relative grid grid-cols-3 px-6 py-6">
                <WheelColumn
                  testIdPrefix="time-hour"
                  enabled={timeEnabled}
                  value={hour}
                  setValue={setHour}
                  items={Array.from({ length: 12 }, (_, i) => i + 1)}
                />
                <WheelColumn
                  testIdPrefix="time-minute"
                  enabled={timeEnabled}
                  value={minute}
                  setValue={setMinute}
                  items={[0, 1, 2, 3, 4, 5].map((x) => x * 10)}
                  format={(n) => String(n).padStart(2, "0")}
                />
                <WheelColumn
                  testIdPrefix="time-ampm"
                  enabled={timeEnabled}
                  value={ampm}
                  setValue={setAmpm}
                  items={["AM", "PM"] as const}
                />

                <div className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 px-6">
                  <div className="h-11 rounded-2xl border border-white/10 bg-black/25" />
                </div>
              </div>
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  );
}

function WheelColumn<T extends string | number>({
  enabled,
  items,
  value,
  setValue,
  format,
  testIdPrefix,
}: {
  enabled: boolean;
  items: readonly T[];
  value: T;
  setValue: (v: T) => void;
  format?: (v: T) => string;
  testIdPrefix?: string;
}) {
  return (
    <div className="flex flex-col items-center gap-2">
      {items.map((it) => {
        const active = it === value;
        return (
          <button
            key={String(it)}
            type="button"
            data-testid={testIdPrefix ? `${testIdPrefix}-${it}` : undefined}
            disabled={!enabled}
            onClick={() => setValue(it)}
            className={cn(
              "w-full rounded-2xl py-2 text-center text-[14px] font-semibold transition-colors",
              active ? "text-core-orange" : "text-core-muted hover:text-core-text"
            )}
          >
            {format ? format(it) : String(it)}
          </button>
        );
      })}
    </div>
  );
}

