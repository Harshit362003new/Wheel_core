import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Task } from "@/types/task";
import {
  clearAllReminders,
  computeReminderAt,
  formatReminderBody,
  getActiveReminderCount,
  getScheduledTaskIds,
  scheduleTaskReminder,
  setNotificationPresenter,
} from "@/lib/reminders";

const baseTask: Task = {
  id: "t1",
  title: "Workout",
  description: "Leg day",
  pillar: "fitness",
  date: "2026-06-01",
  time: "14:30",
  completed: false,
  reminderEnabled: true,
  recurring: "none",
  notificationId: null,
  createdAt: "2026-05-22T10:00:00.000Z",
  updatedAt: "2026-05-22T10:00:00.000Z",
};

describe("computeReminderAt", () => {
  it("returns future datetime for date+time deadline", () => {
    const now = new Date(2026, 4, 22, 10, 0, 0);
    const at = computeReminderAt(baseTask, now);
    expect(at).toEqual(new Date(2026, 5, 1, 14, 30, 0, 0));
  });

  it("returns null when deadline is in the past", () => {
    const now = new Date(2026, 5, 2, 0, 0, 0);
    expect(computeReminderAt(baseTask, now)).toBeNull();
  });

  it("returns next daily slot for recurring tasks", () => {
    const now = new Date(2026, 4, 22, 15, 0, 0);
    const at = computeReminderAt({ ...baseTask, date: null, recurring: "daily", time: "08:00" }, now);
    expect(at).toEqual(new Date(2026, 4, 23, 8, 0, 0, 0));
  });

  it("returns null when reminders disabled", () => {
    expect(computeReminderAt({ ...baseTask, reminderEnabled: false })).toBeNull();
  });
});

describe("scheduleTaskReminder", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    clearAllReminders();
  });

  afterEach(() => {
    vi.useRealTimers();
    clearAllReminders();
  });

  it("fires notification presenter at deadline", () => {
    const fired: Task[] = [];
    setNotificationPresenter((task) => fired.push(task));

    const now = new Date(2026, 4, 22, 14, 0, 0);
    const at = computeReminderAt(baseTask, now)!;
    const id = scheduleTaskReminder(baseTask, now);
    expect(id).toMatch(/^rem_t1_/);
    expect(getActiveReminderCount()).toBe(1);

    vi.advanceTimersByTime(at.getTime() - now.getTime());
    expect(fired).toHaveLength(1);
    expect(fired[0].title).toBe("Workout");
    expect(getActiveReminderCount()).toBe(0);
  });

  it("does not schedule when deadline already passed", () => {
    const now = new Date(2026, 5, 2, 0, 0, 0);
    expect(scheduleTaskReminder(baseTask, now)).toBeNull();
    expect(getScheduledTaskIds()).toHaveLength(0);
  });
});

describe("formatReminderBody", () => {
  it("includes pillar title and description", () => {
    const { title, body } = formatReminderBody(baseTask);
    expect(title).toBe("[Fitness]");
    expect(body).toContain("Workout");
    expect(body).toContain("Leg day");
  });
});
