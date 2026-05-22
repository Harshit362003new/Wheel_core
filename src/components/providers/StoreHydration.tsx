"use client";

import { useEffect } from "react";
import { getScheduledTaskIds } from "@/lib/reminders";
import { syncRemindersFromTasks, useTasksStore } from "@/store/tasksStore";

/** Rehydrate persisted tasks and restore deadline reminder timers. */
export function StoreHydration() {
  useEffect(() => {
    if (process.env.NODE_ENV === "development") {
      (
        window as unknown as { __getScheduledReminders?: () => string[] }
      ).__getScheduledReminders = getScheduledTaskIds;
    }

    const unsub = useTasksStore.persist.onFinishHydration(() => {
      syncRemindersFromTasks(useTasksStore.getState().tasks);
    });
    if (useTasksStore.persist.hasHydrated()) {
      syncRemindersFromTasks(useTasksStore.getState().tasks);
    }
    return unsub;
  }, []);

  return null;
}
