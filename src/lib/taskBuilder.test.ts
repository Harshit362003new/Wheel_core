import { describe, expect, it } from "vitest";
import { applyTaskPatch, buildTaskFromDraft } from "@/lib/taskBuilder";

describe("buildTaskFromDraft", () => {
  it("creates a task with trimmed fields and defaults", () => {
    const now = new Date("2026-05-22T12:00:00.000Z");
    const task = buildTaskFromDraft(
      {
        title: "  Deep Work  ",
        description: "  focus block  ",
        pillar: "knowledge",
        date: "2026-05-25",
        time: "09:30",
      },
      "id-1",
      now
    );

    expect(task).toMatchObject({
      id: "id-1",
      title: "Deep Work",
      description: "focus block",
      pillar: "knowledge",
      date: "2026-05-25",
      time: "09:30",
      completed: false,
      reminderEnabled: true,
      recurring: "none",
      notificationId: null,
    });
  });
});

describe("applyTaskPatch", () => {
  it("updates deadline fields", () => {
    const task = buildTaskFromDraft({ title: "A", pillar: "spirit" }, "a");
    const patched = applyTaskPatch(task, { date: "2026-06-10", time: "18:00" });
    expect(patched.date).toBe("2026-06-10");
    expect(patched.time).toBe("18:00");
  });
});
