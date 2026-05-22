"use client";

import React from "react";
import { cn } from "@/lib/utils";

export function GlassCard({
  className,
  children,
  ...rest
}: React.ComponentProps<"div">) {
  return (
    <div
      {...rest}
      className={cn(
        "relative rounded-xl4 bg-core-card/90 shadow-card backdrop-blur-card",
        "before:pointer-events-none before:absolute before:inset-0 before:rounded-[36px] before:bg-gradient-to-b before:from-white/5 before:to-transparent before:opacity-65",
        className
      )}
    >
      <div className="relative">{children}</div>
    </div>
  );
}

