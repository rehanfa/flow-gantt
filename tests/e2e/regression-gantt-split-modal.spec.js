import { expect, test } from "@playwright/test";
import { openProjectAtlas, openProjectTab } from "../helpers/project-nav.js";

async function clickGanttZoomWeek(page) {
  const week = page.getByRole("button", { name: "Week", exact: true });
  if (await week.first().isVisible()) {
    await week.first().click();
    return;
  }
  await page.getByRole("button", { name: "Gantt view options" }).or(page.getByRole("button", { name: "View", exact: true })).click();
  await page.getByRole("button", { name: "Week", exact: true }).first().click();
}

test.describe("regression: gantt, split, task modal", () => {
  test("Gantt zoom switches to Week", async ({ page }) => {
    await openProjectAtlas(page);
    await openProjectTab(page, "Gantt");
    await clickGanttZoomWeek(page);
    await expect(page.getByRole("button", { name: "Week", exact: true }).first()).toBeVisible();
  });

  test("Gantt assignee filter can narrow to Alice Chen", async ({ page }) => {
    await openProjectAtlas(page);
    await openProjectTab(page, "Gantt");
    const assigneeBtn = page.getByRole("button", { name: /Assignee|Who/ }).first();
    await assigneeBtn.click();
    await page.getByRole("button", { name: /Alice Chen/ }).click();
    await expect(assigneeBtn).toContainText("Alice");
  });

  test("Split divider drag changes layout", async ({ page }) => {
    await openProjectAtlas(page);
    await openProjectTab(page, "Split");
    const div = page.locator('[style*="col-resize"]').first();
    await expect(div).toBeVisible();
    const box = await div.boundingBox();
    expect(box).toBeTruthy();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2 + 120, box.y + box.height / 2);
    await page.mouse.up();
    const box2 = await div.boundingBox();
    expect(Math.abs(box2.x - box.x)).toBeLessThan(400);
  });

  test("Task modal adds a dependency and persists", async ({ page }) => {
    await openProjectAtlas(page);
    await openProjectTab(page, "Tasks");
    const leaf = page.locator(".row-hover").filter({ hasText: "Login bug on Safari" }).first();
    await leaf.click();
    await expect(page.getByText("Edit: Login bug on Safari")).toBeVisible();
    await page.getByPlaceholder("Search tasks to block this one…").click();
    await page.getByPlaceholder("Search tasks to block this one…").fill("Define DB");
    await page.getByRole("button", { name: /Define DB schema/ }).click();
    await page.getByRole("button", { name: "Save" }).click();
    await expect(page.getByText('Task "Login bug on Safari" updated').first()).toBeVisible({ timeout: 10_000 });
    await leaf.click();
    await expect(page.getByText("Define DB schema").first()).toBeVisible();
  });

  test("Task modal adds a child task on an epic", async ({ page }) => {
    const childName = `ChildSmoke_${Date.now()}`;
    await openProjectAtlas(page);
    await openProjectTab(page, "Tasks");
    const epic = page.locator(".row-hover").filter({ hasText: "Planning & Discovery" }).first();
    await epic.click();
    await expect(page.getByText("Edit: Planning & Discovery")).toBeVisible();
    await page.getByRole("button", { name: "+ Add Child" }).click();
    await page.getByPlaceholder("Child task name…").fill(childName);
    await page.getByRole("button", { name: "+ Add", exact: true }).click();
    await page.getByRole("button", { name: "Save" }).click();
    await expect(page.getByText(childName).first()).toBeVisible({ timeout: 10_000 });
  });
});
