"use client";

import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export function GlowingButton({
  children,
  className,
  onClick,
  type = "button",
  disabled,
}: {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  type?: "button" | "submit";
  disabled?: boolean;
}) {
  return (
    <motion.button
      type={type}
      whileTap={{ scale: 0.98 }}
      whileHover={disabled ? undefined : { scale: 1.01 }}
      onClick={disabled ? undefined : onClick}
      disabled={disabled}
      className={cn(
        "w-full rounded-xl3 px-5 py-3 text-[15px] font-semibold text-black",
        "bg-core-orange shadow-glow transition-shadow duration-200 hover:shadow-glowHover",
        "disabled:opacity-35 disabled:cursor-not-allowed",
        className
      )}
    >
      {children}
    </motion.button>
  );
}

