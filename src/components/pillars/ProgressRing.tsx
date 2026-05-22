"use client";

import React, { useMemo } from "react";
import { motion } from "framer-motion";

export function ProgressRing({ value }: { value: number }) {
  const v = Math.max(0, Math.min(1, value));
  const { circumference, dash } = useMemo(() => {
    const r = 16;
    const c = 2 * Math.PI * r;
    return { circumference: c, dash: c * (1 - v) };
  }, [v]);

  return (
    <div className="relative h-10 w-10">
      <svg viewBox="0 0 44 44" className="h-10 w-10 -rotate-90">
        <circle
          cx="22"
          cy="22"
          r="16"
          stroke="rgba(255,255,255,0.10)"
          strokeWidth="4"
          fill="none"
        />
        <motion.circle
          cx="22"
          cy="22"
          r="16"
          stroke="rgba(255,106,0,0.95)"
          strokeWidth="4"
          fill="none"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: dash }}
          transition={{ duration: 0.55, ease: [0.2, 0.9, 0.2, 1] }}
          style={{
            filter: "drop-shadow(0 0 12px rgba(255,106,0,0.35))",
          }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-[11px] font-semibold text-core-muted">
        {Math.round(v * 100)}%
      </div>
    </div>
  );
}

