import { PILLARS } from "@/lib/pillars";
import type { Task } from "@/types/task";

type TimerHandle = ReturnType<typeof setTimeout>;

const activeTimers = new Map<string, TimerHandle>();

export function parseLocalDateTime(dateISO: string, timeHHmm: string): Date {
  const [yyyy, mm, dd] = dateISO.split("-").map(Number);
  const [hh, mi] = timeHHmm.split(":").map(Number);
  return new Date(yyyy, mm - 1, dd, hh, mi, 0, 0);
}

/** Next fire time for a task reminder, or null if none should be scheduled. */
export function computeReminderAt(task: Task, now = new Date()): Date | null {
  if (!task.reminderEnabled || !task.time) return null;

  const [hh, mm] = task.time.split(":").map(Number);

  if (task.recurring === "daily") {
    let at = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hh, mm, 0, 0);
    if (at.getTime() <= now.getTime()) {
      at = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, hh, mm, 0, 0);
    }
    return at;
  }

  if (!task.date) return null;

  const at = parseLocalDateTime(task.date, task.time);
  return at.getTime() > now.getTime() ? at : null;
}

export function formatReminderBody(task: Task): { title: string; body: string } {
  const pillar = PILLARS.find((p) => p.id === task.pillar);
  const title = `[${pillar?.title ?? "Core"}]`;
  const body = task.description?.trim() ? `${task.title}\n${task.description.trim()}` : task.title;
  return { title, body };
}

export type NotificationPresenter = (task: Task) => void;

let presenter: NotificationPresenter = defaultPresenter;

function defaultPresenter(task: Task): void {
  if (typeof window === "undefined" || !("Notification" in window)) return;
  if (Notification.permission !== "granted") return;
  const { title, body } = formatReminderBody(task);
  new Notification(title, { body, tag: task.id });
}

export function setNotificationPresenter(fn: NotificationPresenter): void {
  presenter = fn;
}

export function resetNotificationPresenter(): void {
  presenter = defaultPresenter;
}

export async function ensureNotificationPermission(): Promise<boolean> {
  if (typeof window === "undefined" || !("Notification" in window)) return false;
  if (Notification.permission === "granted") return true;
  if (Notification.permission === "denied") return false;
  const result = await Notification.requestPermission();
  return result === "granted";
}

export function cancelTaskReminder(taskId: string): void {
  const handle = activeTimers.get(taskId);
  if (handle !== undefined) {
    clearTimeout(handle);
    activeTimers.delete(taskId);
  }
}

export function scheduleTaskReminder(task: Task, now = new Date()): string | null {
  cancelTaskReminder(task.id);

  const at = computeReminderAt(task, now);
  if (!at) return null;

  const delay = at.getTime() - now.getTime();
  const notificationId = `rem_${task.id}_${at.getTime()}`;

  const handle = setTimeout(() => {
    presenter(task);
    activeTimers.delete(task.id);
    if (task.recurring === "daily" && !task.completed) {
      scheduleTaskReminder(task, new Date());
    }
  }, delay);

  activeTimers.set(task.id, handle);
  return notificationId;
}

export function rescheduleTaskReminder(task: Task): string | null {
  if (task.completed || !task.reminderEnabled) {
    cancelTaskReminder(task.id);
    return null;
  }
  return scheduleTaskReminder(task);
}

export function getActiveReminderCount(): number {
  return activeTimers.size;
}

export function clearAllReminders(): void {
  for (const id of activeTimers.keys()) {
    cancelTaskReminder(id);
  }
}

/** Test-only: list task ids with pending timers */
export function getScheduledTaskIds(): string[] {
  return [...activeTimers.keys()];
}
