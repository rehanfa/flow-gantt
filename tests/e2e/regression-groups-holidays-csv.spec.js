import { expect, test } from "@playwright/test";
import { openProjectAtlas, openProjectTab } from "../helpers/project-nav.js";

test.describe("regression: groups, holidays, csv errors", () => {
  test("group removal with tasks shows confirm UI then cancels cleanly", async ({ page }) => {
    await openProjectAtlas(page);
    await openProjectTab(page, "Groups");
    await page.getByRole("button", { name: "Remove" }).first().click();
    await expect(page.getByText(/Move \d+ task/).first()).toBeVisible();
    await page.getByText(/Move \d+ task/).locator("..").getByRole("button", { name: "Cancel" }).click();
    await expect(page.getByText(/Move \d+ task/).first()).toHaveCount(0);
  });

  test("holidays manual add save and remove", async ({ page }) => {
    const name = `Manual Hol ${Date.now()}`;
    await openProjectAtlas(page);
    await openProjectTab(page, "Holidays");
    await page.getByPlaceholder("Holiday name…").fill(name);
    await page.getByPlaceholder("Holiday name…").locator("..").getByRole("button", { name: "+ Add" }).click();
    await expect(page.getByText(name).first()).toBeVisible();
    await page.getByRole("button", { name: "Save Changes" }).click();
    await expect(page.getByText("Holidays saved").first()).toBeVisible();
    await page.getByText(name, { exact: true }).first().locator("..").locator("..").getByText("✕", { exact: true }).click();
    await page.getByRole("button", { name: "Save Changes" }).click();
    await expect(page.getByText(name)).toHaveCount(0);
  });

  test("holidays CSV import shows error for invalid headers", async ({ page }) => {
    await openProjectAtlas(page);
    await openProjectTab(page, "Holidays");
    await page.getByTestId("holiday-csv-import-input").setInputFiles({
      name: "bad.csv",
      mimeType: "text/csv",
      buffer: Buffer.from("foo,bar\n1,2\n"),
    });
    await expect(page.getByText(/CSV must have Date and Holiday Name columns/i).first()).toBeVisible();
  });

  test("tasks CSV menu rejects empty file rows", async ({ page }) => {
    await openProjectAtlas(page);
    await openProjectTab(page, "Tasks");
    await page.getByRole("button", { name: "CSV" }).last().click();
    await page.locator("label").filter({ hasText: "Import Tasks" }).locator('input[type="file"]').setInputFiles({
      name: "empty.csv",
      mimeType: "text/csv",
      buffer: Buffer.from("Task Name,Type,Group\n"),
    });
    await expect(page.getByText("CSV has no data rows").first()).toBeVisible({ timeout: 10_000 });
  });
});
