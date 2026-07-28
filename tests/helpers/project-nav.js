import { expect } from "@playwright/test";

export async function openProjectAtlas(page) {
  await page.goto("/");
  await expect(page.locator(".proj-card").filter({ hasText: "Project Atlas" }).first()).toBeVisible();
  await page.locator(".proj-card").filter({ hasText: "Project Atlas" }).first().click();
  await expect(page.getByRole("button", { name: "Add Task" })).toBeVisible();
}

export async function openProjectTab(page, label) {
  await page.locator("button").filter({ hasText: label }).first().click();
}

/** Gantt toolbar: wide layout exposes "Today"; narrow layout folds zoom/deps/today into "View". */
export async function expectGanttScrollToTodayAffordance(page) {
  await expect(
    page.getByRole("button", { name: "Today" }).or(page.getByRole("button", { name: "View" }))
  ).toBeVisible();
}

export async function expectDownload(page, trigger, filename) {
  const downloadPromise = page.waitForEvent("download");
  await trigger();
  const download = await downloadPromise;
  expect(await download.failure()).toBeNull();
  expect(download.suggestedFilename()).toBe(filename);
}
