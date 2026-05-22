"use client";

import React, { useCallback, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { PillarId } from "@/lib/pillars";
import { GlowingButton } from "@/components/ui/GlowingButton";
import { GlassCard } from "@/components/ui/GlassCard";
import { useRouter } from "next/navigation";

export function AddTaskModal({
  open,
  pillarId,
  onClose,
  onSave,
}: {
  open: boolean;
  pillarId: PillarId | null;
  onClose: () => void;
  onSave: (input: { title: string; pillar: PillarId }) => void;
}) {
  const [title, setTitle] = useState("");
  const router = useRouter();

  const canSave = useMemo(() => !!pillarId && title.trim().length > 0, [pillarId, title]);

  const close = useCallback(() => {
    setTitle("");
    onClose();
  }, [onClose]);

  const save = useCallback(() => {
    if (!pillarId) return;
    const t = title.trim();
    if (!t) return;
    onSave({ title: t, pillar: pillarId });
    close();
  }, [pillarId, title, onSave, close]);

  return (
    <AnimatePresence>
      {open ? (
        <>
          <motion.div
            key="overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm"
            onClick={close}
          />

          <motion.div
            key="modal"
            initial={{ opacity: 0, y: 18, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.985 }}
            transition={{ type: "spring", stiffness: 520, damping: 36 }}
            className="fixed inset-0 z-50 grid place-items-start px-4 pt-24"
            aria-modal="true"
            role="dialog"
          >
            <GlassCard className="w-full max-w-[420px] rounded-xl3 px-5 py-5">
              <div className="flex items-start justify-between">
                <div className="text-[16px] font-semibold text-core-text">New Task</div>
                <button
                  type="button"
                  onClick={close}
                  className="rounded-full p-2 text-core-muted hover:bg-white/5"
                  aria-label="Close"
                >
                  <X className="h-4.5 w-4.5" />
                </button>
              </div>

              <div className="mt-4">
                <div className="text-[12px] font-medium text-core-muted">Task title</div>
                <input
                  autoFocus
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder=""
                  className={cn(
                    "mt-2 w-full rounded-2xl border border-core-border bg-white/5 px-4 py-3",
                    "text-[14px] font-medium text-core-text outline-none",
                    "focus:border-core-orange/40 focus:ring-2 focus:ring-core-orange/15"
                  )}
                />
              </div>

              <button
                type="button"
                onClick={() => router.push("/details")}
                className={cn(
                  "mt-4 w-full rounded-2xl border border-core-border bg-white/3 px-4 py-3",
                  "text-center text-[14px] font-semibold text-core-muted hover:bg-white/6"
                )}
              >
                Add Details →
              </button>

              <div className="mt-4">
                <GlowingButton disabled={!canSave} onClick={save}>
                  Save
                </GlowingButton>
              </div>

              <button
                type="button"
                onClick={close}
                className="mt-3 w-full rounded-2xl py-2 text-[14px] font-semibold text-core-muted hover:bg-white/4"
              >
                Cancel
              </button>
            </GlassCard>
          </motion.div>
        </>
      ) : null}
    </AnimatePresence>
  );
}

