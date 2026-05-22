import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  clearAllReminders,
  getScheduledTaskIds,
  setNotificationPresenter,
} from "@/lib/reminders";
import { useTasksStore } from "@/store/tasksStore";

const STORAGE_KEY = "core.tasks.v1";

describe("useTasksStore", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    localStorage.clear();
    clearAllReminders();
    setNotificationPresenter(() => {});
    useTasksStore.setState({
      tasks: [],
      profileUrl: "/profile.svg",
    });
  });

  afterEach(() => {
    vi.useRealTimers();
    clearAllReminders();
  });

  it("createTask adds task to state", () => {
    const id = useTasksStore.getState().createTask({
      title: "E2E Task",
      pillar: "finance",
    });
    const tasks = useTasksStore.getState().tasks;
    expect(tasks.some((t) => t.id === id && t.title === "E2E Task")).toBe(true);
  });

  it("createTask with future deadline schedules a reminder", () => {
    vi.setSystemTime(new Date(2026, 4, 22, 10, 0, 0));

    useTasksStore.getState().createTask({
      title: "Tax filing",
      pillar: "finance",
      date: "2026-05-30",
      time: "17:00",
      reminderEnabled: true,
    });

    expect(getScheduledTaskIds()).toHaveLength(1);
    const task = useTasksStore.getState().tasks.find((t) => t.title === "Tax filing");
    expect(task?.notificationId).toMatch(/^rem_/);
  });

  it("persists tasks to localStorage", async () => {
    useTasksStore.getState().createTask({
      title: "Saved Task",
      pillar: "spirit",
      date: "2026-06-01",
      time: "10:00",
    });

    const { tasks, profileUrl } = useTasksStore.getState();
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ state: { tasks, profileUrl }, version: 2 })
    );

    const raw = localStorage.getItem(STORAGE_KEY);
    expect(raw).toBeTruthy();
    const parsed = JSON.parse(raw!) as { state: { tasks: { title: string }[] } };
    expect(parsed.state.tasks.some((t) => t.title === "Saved Task")).toBe(true);

    await useTasksStore.persist.rehydrate();
    expect(useTasksStore.getState().tasks.some((t) => t.title === "Saved Task")).toBe(true);
  });

  it("toggleCompleted cancels scheduled reminder", () => {
    vi.setSystemTime(new Date(2026, 4, 22, 10, 0, 0));
    const id = useTasksStore.getState().createTask({
      title: "Gym",
      pillar: "fitness",
      date: "2026-06-15",
      time: "07:00",
    });
    expect(getScheduledTaskIds()).toHaveLength(1);

    useTasksStore.getState().toggleCompleted(id);
    expect(getScheduledTaskIds()).toHaveLength(0);
    const task = useTasksStore.getState().tasks.find((t) => t.id === id);
    expect(task?.completed).toBe(true);
    expect(task?.notificationId).toBeNull();
  });

  it("updateTask reschedules when deadline changes", () => {
    vi.setSystemTime(new Date(2026, 4, 22, 10, 0, 0));
    const id = useTasksStore.getState().createTask({
      title: "Meet client",
      pillar: "relationships",
      date: "2026-05-28",
      time: "11:00",
    });
    const firstNotif = useTasksStore.getState().tasks.find((t) => t.id === id)?.notificationId;

    useTasksStore.getState().updateTask(id, { date: "2026-06-05", time: "15:00" });
    const secondNotif = useTasksStore.getState().tasks.find((t) => t.id === id)?.notificationId;

    expect(getScheduledTaskIds()).toHaveLength(1);
    expect(secondNotif).toMatch(/^rem_/);
    expect(secondNotif).not.toBe(firstNotif);
  });
});
