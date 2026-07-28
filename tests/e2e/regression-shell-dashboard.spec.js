import { expect, test } from "@playwright/test";
import { openProjectAtlas, openProjectTab } from "../helpers/project-nav.js";

test.describe("regression: shell and dashboard", () => {
  test("command palette opens and closes with Escape", async ({ page }) => {
    await openProjectAtlas(page);
    await page.keyboard.press("Control+KeyK");
    await expect(page.getByPlaceholder(/Search tasks, projects/i)).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByPlaceholder(/Search tasks, projects/i)).toHaveCount(0);
  });

  test("dashboard Overdue stat opens Tasks with overdue filter affordance", async ({ page }) => {
    await openProjectAtlas(page);
    await page.locator(".stat-card").filter({ hasText: "Overdue" }).first().click();
    await expect(page.getByPlaceholder("Search tasks…")).toBeVisible();
    await expect(page.getByRole("button", { name: /^Overdue/ }).first()).toBeVisible();
  });

  test("ArrowRight moves from dashboard to Tasks tab", async ({ page }) => {
    await openProjectAtlas(page);
    await expect(page.locator(".stat-card").first()).toBeVisible();
    await page.keyboard.press("ArrowRight");
    await expect(page.getByPlaceholder("Search tasks…")).toBeVisible();
  });

  test("shortcuts help opens with ? outside inputs", async ({ page }) => {
    await openProjectAtlas(page);
    await page.keyboard.press("Shift+Slash");
    await expect(page.getByText(/Keyboard shortcuts/i).first()).toBeVisible();
    await page.keyboard.press("Escape");
  });
});
