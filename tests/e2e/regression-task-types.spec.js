import { expect, test } from "@playwright/test";
import { openProjectAtlas, openProjectTab } from "../helpers/project-nav.js";

test.describe("regression: task filters and types", () => {
  test("task list status filter hides Done tasks when set to Blocked", async ({ page }) => {
    await openProjectAtlas(page);
    await openProjectTab(page, "Tasks");
    await expect(page.locator(".row-hover").filter({ hasText: "Wireframes" }).first()).toBeVisible();
    await page.getByRole("button", { name: /^Status/ }).click();
    await page.getByRole("button", { name: "Blocked", exact: true }).click();
    await expect(page.locator(".row-hover").filter({ hasText: "Wireframes" })).toHaveCount(0);
    await page.getByRole("button", { name: "Clear" }).click();
    await expect(page.locator(".row-hover").filter({ hasText: "Wireframes" }).first()).toBeVisible();
  });

  test("Types tab adds a custom type and persists after save", async ({ page }) => {
    const typeName = `ChoreType_${Date.now()}`;
    await openProjectAtlas(page);
    await openProjectTab(page, "Types");
    await expect(page.getByRole("heading", { name: "Task Types" })).toBeVisible();
    await page.getByPlaceholder("e.g. Feature, Chore, Design…").fill(typeName);
    await page.getByRole("button", { name: "+ Add Type" }).click();
    await expect(page.getByText(typeName, { exact: true }).first()).toBeVisible();
    await page.getByRole("button", { name: "Save Changes" }).click();
    await expect(page.getByText("Task types saved").first()).toBeVisible();
    await openProjectTab(page, "Tasks");
    await page.getByRole("button", { name: "Add Task" }).click();
    await expect(page.getByRole("button", { name: new RegExp(typeName) })).toBeVisible();
    await page.keyboard.press("Escape");
    await openProjectTab(page, "Types");
    await page
      .locator("div")
      .filter({ hasText: typeName })
      .filter({ has: page.getByRole("button", { name: "Remove" }) })
      .getByRole("button", { name: "Remove" })
      .first()
      .click();
    await page.getByRole("button", { name: "Confirm Remove" }).click();
    await expect(page.getByText(`Type removed, tasks moved to "Task"`).first()).toBeVisible();
  });
});
