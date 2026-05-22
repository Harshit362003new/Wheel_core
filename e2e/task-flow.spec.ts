import { expect, test } from "@playwright/test";

const STORAGE_KEY = "core.tasks.v1";

function futureDateIso(daysAhead = 7): string {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  const yyyy = String(d.getFullYear());
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

async function selectCalendarDay(page: import("@playwright/test").Page, iso: string) {
  const day = page.getByTestId(`calendar-day-${iso}`);
  if (await day.isVisible()) {
    await day.click();
    return;
  }
  await page.getByLabel("Next month").click();
  await day.click();
}

test.describe("Task creation, persistence, and reminders", () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      class NotificationMock {
        static permission: NotificationPermission = "granted";
        static requestPermission = async () => "granted" as NotificationPermission;
        constructor(
          public title: string,
          public options?: NotificationOptions
        ) {}
      }
      // @ts-expect-error test mock
      window.Notification = NotificationMock;
    });
    await page.goto("/");
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    await expect(page.getByText("Core").first()).toBeVisible();
  });

  test("creates a task with deadline and shows it on pillar timeline", async ({ page }) => {
    const uniqueTitle = `Playwright Task ${Date.now()}`;
    const deadline = futureDateIso(10);

    await page.getByTestId("pillar-card-fitness").getByLabel("Add task to Fitness").click();
    await expect(page.getByText("New Task")).toBeVisible();

    await page.getByTestId("new-task-title").fill(uniqueTitle);
    await page.getByTestId("new-task-details-link").click();

    await expect(page.getByText("Details")).toBeVisible();
    await page.getByTestId("details-date-toggle").click();
    await selectCalendarDay(page, deadline);
    await page.getByTestId("details-time-toggle").click();
    await page.getByTestId("time-hour-3").click();
    await page.getByTestId("time-ampm-PM").click();
    await page.getByTestId("details-save").click();

    await expect(page).toHaveURL(/\/pillar\/fitness$/);
    await expect(page.getByTestId("pillar-timeline")).toContainText(uniqueTitle);
    await expect(page.getByTestId("pillar-timeline")).toContainText(deadline);
  });

  test("persists created task after reload", async ({ page }) => {
    const uniqueTitle = `Persisted ${Date.now()}`;

    await page.getByTestId("pillar-card-knowledge").getByLabel("Add task to Knowledge").click();
    await page.getByTestId("new-task-title").fill(uniqueTitle);
    await page.getByTestId("new-task-details-link").click();
    await page.getByTestId("details-save").click();
    await expect(page.getByTestId("pillar-timeline")).toContainText(uniqueTitle);

    const storedBeforeReload = await page.evaluate((key) => localStorage.getItem(key), STORAGE_KEY);
    expect(storedBeforeReload).toContain(uniqueTitle);

    await page.reload();
    await expect(page.getByTestId("pillar-timeline")).toContainText(uniqueTitle);
  });

  test("schedules reminder when deadline is set", async ({ page }) => {
    const uniqueTitle = `Reminder ${Date.now()}`;
    const deadline = futureDateIso(5);

    await page.getByTestId("pillar-card-finance").getByLabel("Add task to Finance").click();
    await page.getByTestId("new-task-title").fill(uniqueTitle);
    await page.getByTestId("new-task-details-link").click();
    await page.getByTestId("details-date-toggle").click();
    await selectCalendarDay(page, deadline);
    await page.getByTestId("details-time-toggle").click();
    await page.getByTestId("time-hour-9").click();
    await page.getByTestId("details-save").click();

    const stored = await page.evaluate(
      ({ key, title }) => {
        const raw = localStorage.getItem(key);
        if (!raw) return null;
        const parsed = JSON.parse(raw) as {
          state: { tasks: { title: string; notificationId: string | null; time: string | null }[] };
        };
        return parsed.state.tasks.find((t) => t.title === title) ?? null;
      },
      { key: STORAGE_KEY, title: uniqueTitle }
    );

    expect(stored?.time).toBe("09:00");
    expect(stored?.notificationId).toMatch(/^rem_/);

    const scheduledIds = await page.evaluate(() => {
      return (window as unknown as { __getScheduledReminders?: () => string[] })
        .__getScheduledReminders?.();
    });
    expect(scheduledIds?.length).toBeGreaterThan(0);
  });
});
