"use client";

import React from "react";
import { cn } from "@/lib/utils";

export function TaskItem({
  title,
  time,
  muted,
}: {
  title: string;
  time?: string | null;
  muted?: boolean;
}) {
  return (
    <div className={cn("flex items-center justify-between gap-3 py-1.5", muted && "opacity-75")}>
      <div className="flex items-center gap-2.5 min-w-0">
        <span className="h-1.5 w-1.5 rounded-full bg-core-orange shadow-[0_0_18px_rgba(255,106,0,0.55)]" />
        <div className="truncate text-[13.5px] font-medium text-core-text/90">{title}</div>
      </div>
      <div className="shrink-0 text-[12.5px] font-medium text-core-muted">{time ?? ""}</div>
    </div>
  );
}

