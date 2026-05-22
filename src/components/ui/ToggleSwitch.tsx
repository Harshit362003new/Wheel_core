"use client";

import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export function ToggleSwitch({
  checked,
  onCheckedChange,
  className,
  ...rest
}: {
  checked: boolean;
  onCheckedChange: (next: boolean) => void;
  className?: string;
} & Omit<React.ComponentProps<"button">, "type" | "onClick">) {
  return (
    <button
      type="button"
      {...rest}
      onClick={() => onCheckedChange(!checked)}
      className={cn(
        "relative h-7 w-12 rounded-full border border-core-border transition-colors",
        checked ? "bg-core-orange/90" : "bg-white/10",
        className
      )}
      aria-pressed={checked}
    >
      <motion.span
        layout
        transition={{ type: "spring", stiffness: 520, damping: 34 }}
        className={cn(
          "absolute top-1 h-5 w-5 rounded-full bg-white shadow-[0_10px_24px_rgba(0,0,0,0.35)]",
          checked ? "left-6" : "left-1"
        )}
      />
    </button>
  );
}

