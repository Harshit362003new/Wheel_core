import type { PillarId } from "@/lib/pillars";
import type { Task, TaskDraft, TaskId } from "@/types/task";

export function buildTaskFromDraft(draft: TaskDraft, id: TaskId, now = new Date()): Task {
  const iso = now.toISOString();
  return {
    id,
    title: draft.title.trim(),
    description: draft.description?.trim() ? draft.description.trim() : null,
    pillar: draft.pillar,
    date: draft.date ?? null,
    time: draft.time ?? null,
    completed: false,
    reminderEnabled: draft.reminderEnabled ?? true,
    recurring: draft.recurring ?? "none",
    notificationId: null,
    createdAt: iso,
    updatedAt: iso,
  };
}

export function applyTaskPatch(task: Task, patch: Partial<TaskDraft>, now = new Date()): Task {
  return {
    ...task,
    title: patch.title ? patch.title.trim() : task.title,
    description:
      patch.description !== undefined
        ? patch.description?.trim()
          ? patch.description.trim()
          : null
        : task.description,
    date: patch.date !== undefined ? patch.date : task.date,
    time: patch.time !== undefined ? patch.time : task.time,
    recurring: patch.recurring ?? task.recurring,
    reminderEnabled:
      patch.reminderEnabled !== undefined ? patch.reminderEnabled : task.reminderEnabled,
    updatedAt: now.toISOString(),
  };
}

export function isValidPillarId(id: string): id is PillarId {
  return ["spirit", "fitness", "finance", "knowledge", "relationships"].includes(id);
}
