import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { PillarId } from "@/lib/pillars";
import {
  cancelTaskReminder,
  ensureNotificationPermission,
  rescheduleTaskReminder,
} from "@/lib/reminders";
import { applyTaskPatch, buildTaskFromDraft } from "@/lib/taskBuilder";
import type { Task, TaskDraft, TaskId } from "@/types/task";
import { uuid } from "@/lib/uuid";

type State = {
  tasks: Task[];
  profileUrl: string | null;

  createTask: (draft: TaskDraft) => TaskId;
  toggleCompleted: (taskId: TaskId) => void;
  updateTask: (taskId: TaskId, patch: Partial<TaskDraft>) => void;
};

const nowIso = () => new Date().toISOString();

const demoTasks: Task[] = [
  {
    id: "demo_1",
    title: "Morning Meditation",
    description: null,
    pillar: "spirit",
    date: null,
    time: "08:00",
    completed: false,
    reminderEnabled: true,
    recurring: "daily",
    notificationId: null,
    createdAt: nowIso(),
    updatedAt: nowIso(),
  },
  {
    id: "demo_2",
    title: "Read Bhagavad Gita",
    description: null,
    pillar: "spirit",
    date: null,
    time: "10:00",
    completed: false,
    reminderEnabled: false,
    recurring: "none",
    notificationId: null,
    createdAt: nowIso(),
    updatedAt: nowIso(),
  },
  {
    id: "demo_3",
    title: "Gratitude Journal",
    description: null,
    pillar: "spirit",
    date: null,
    time: "09:00",
    completed: false,
    reminderEnabled: true,
    recurring: "daily",
    notificationId: null,
    createdAt: nowIso(),
    updatedAt: nowIso(),
  },
  {
    id: "demo_4",
    title: "Evening Reflection",
    description: null,
    pillar: "spirit",
    date: null,
    time: "20:00",
    completed: false,
    reminderEnabled: true,
    recurring: "daily",
    notificationId: null,
    createdAt: nowIso(),
    updatedAt: nowIso(),
  },
];

function withReminder(task: Task): Task {
  const notificationId = rescheduleTaskReminder(task);
  return { ...task, notificationId };
}

export const useTasksStore = create<State>()(
  persist(
    (set) => ({
      tasks: demoTasks,
      profileUrl: "/profile.svg",

      createTask: (draft) => {
        const id = uuid();
        void ensureNotificationPermission();
        const task = withReminder(buildTaskFromDraft(draft, id));
        set((s) => ({ tasks: [task, ...s.tasks] }));
        return id;
      },

      toggleCompleted: (taskId) =>
        set((s) => ({
          tasks: s.tasks.map((t) => {
            if (t.id !== taskId) return t;
            const completed = !t.completed;
            const next = { ...t, completed, updatedAt: nowIso() };
            if (completed) {
              cancelTaskReminder(taskId);
              return { ...next, notificationId: null };
            }
            const notificationId = rescheduleTaskReminder(next);
            return { ...next, notificationId };
          }),
        })),

      updateTask: (taskId, patch) =>
        set((s) => ({
          tasks: s.tasks.map((t) => {
            if (t.id !== taskId) return t;
            const next = applyTaskPatch(t, patch);
            const notificationId = rescheduleTaskReminder(next);
            return { ...next, notificationId };
          }),
        })),
    }),
    {
      name: "core.tasks.v1",
      version: 2,
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({
        tasks: s.tasks,
        profileUrl: s.profileUrl,
      }),
      migrate: (persisted) => {
        const state = persisted as State;
        if (state?.tasks) {
          state.tasks = state.tasks.map((t) => ({
            ...t,
            notificationId: t.notificationId ?? null,
          }));
        }
        return state;
      },
    }
  )
);

export function tasksForPillar(tasks: Task[], pillar: PillarId): Task[] {
  return tasks
    .filter((t) => t.pillar === pillar)
    .slice()
    .sort((a, b) => (a.time ?? "99:99").localeCompare(b.time ?? "99:99"));
}

/** Re-schedule reminders after hydration (browser only). */
export function syncRemindersFromTasks(tasks: Task[]): void {
  if (typeof window === "undefined") return;
  for (const task of tasks) {
    if (!task.completed && task.reminderEnabled) {
      rescheduleTaskReminder(task);
    }
  }
}
