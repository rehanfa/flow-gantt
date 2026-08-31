import { expect } from "@playwright/test";

export async function signInAsLocalUser(page, options = {}) {
  const email = options.email || "smoke.user@example.com";
  const password = options.password || "smoke-password";

  await expect(page.getByTestId("auth-gate")).toBeVisible();
  await page.getByTestId("auth-email").fill(email);
  await page.getByTestId("auth-password").fill(password);
  await page.getByTestId("auth-submit").click();
  await expect(page.getByTestId("auth-gate")).toHaveCount(0);
  await expect(page.getByTestId("auth-account")).toBeVisible();
}

export async function openProjectAtlas(page, options = {}) {
  await page.goto("/");
  await signInAsLocalUser(page, options);
  await expect(page.locator(".proj-card").filter({ hasText: "Project Atlas" }).first()).toBeVisible();
  await page.locator(".proj-card").filter({ hasText: "Project Atlas" }).first().click();
  await expect(page.getByTestId("project-add-task")).toBeVisible();
}

export async function openProjectTab(page, label) {
  await page.locator("button").filter({ hasText: label }).first().click();
}

/** Gantt toolbar: wide layout exposes "Today"; narrow layout folds zoom/deps/today into "View". */
export async function expectGanttScrollToTodayAffordance(page) {
  await expect(
    page.getByRole("button", { name: "Today", exact: true })
      .or(page.getByRole("button", { name: "Gantt view options" }))
  ).toBeVisible();
}

export async function expectDownload(page, trigger, filename) {
  const downloadPromise = page.waitForEvent("download");
  await trigger();
  const download = await downloadPromise;
  expect(await download.failure()).toBeNull();
  expect(download.suggestedFilename()).toBe(filename);
}
