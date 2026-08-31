import { expect, test } from "@playwright/test";
import {
  expectDownload,
  expectGanttScrollToTodayAffordance,
  openProjectAtlas,
  openProjectTab,
  signInAsLocalUser,
} from "../helpers/project-nav.js";

test.describe("minimal smoke suite", () => {
  test("opens Project Atlas and renders core tabs", async ({ page }) => {
    await openProjectAtlas(page);

    await openProjectTab(page, "Tasks");
    await expect(page.getByRole("button", { name: "Add Task" })).toBeVisible();
    await expect(page.getByTestId("task-filters")).toBeVisible();
    await page.getByTestId("task-filters").click();
    await expect(page.getByTestId("task-filter-overdue")).toBeVisible();
    await page.getByTestId("task-filters").click();

    await openProjectTab(page, "Gantt");
    await expectGanttScrollToTodayAffordance(page);

    await openProjectTab(page, "Split");
    await expectGanttScrollToTodayAffordance(page);
    await expect(page.getByTestId("split-divider")).toBeVisible();

    await openProjectTab(page, "Members");
    await expect(page.getByText("Team", { exact: true })).toBeVisible();

    await openProjectTab(page, "Holidays");
    await expect(page.getByText("Holidays & Leaves")).toBeVisible();
  });

  test("loads preset region holidays on first Load click", async ({ page }) => {
    await openProjectAtlas(page);
    await openProjectTab(page, "Holidays");
    await expect(page.getByText("Holidays & Leaves")).toBeVisible();

    await page.getByRole("button", { name: "Add Region" }).click();
    await page.getByPlaceholder("Region name…").fill("UAE");
    await page.getByPlaceholder("Region name…").press("Enter");

    await expect(page.getByRole("button", { name: /Load \d+ UAE Holidays/ })).toBeVisible();
    await page.getByRole("button", { name: /Load \d+ UAE Holidays/ }).click();

    await expect(page.getByText(/Loaded [1-9]\d* new holidays from UAE/)).toBeVisible();
    await expect(page.getByText("New Year's Day").first()).toBeVisible();
  });

  test("adds and removes an empty task group on Groups tab", async ({ page }) => {
    const groupName = "SmokeEmptyGroup";
    await openProjectAtlas(page);
    await openProjectTab(page, "Groups");
    await expect(page.getByRole("heading", { name: "Task Groups" })).toBeVisible();

    await page.getByPlaceholder("e.g. Design, Backend, Release…").fill(groupName);
    await page.getByRole("button", { name: "+ Add" }).click();
    await expect(page.getByText(groupName, { exact: true })).toBeVisible();

    await page.getByRole("button", { name: "Save Changes" }).click();
    await expect(page.getByText("Groups saved").first()).toBeVisible();

    // New group is appended after seed groups (Planning, Design, Development, QA) — target its Remove button.
    await page.getByRole("button", { name: "Remove" }).last().click();
    await expect(page.getByText(groupName, { exact: true })).toHaveCount(0);

    await page.getByRole("button", { name: "Save Changes" }).click();
    await expect(page.getByText("Groups saved").first()).toBeVisible();
    await expect(page.getByText(groupName, { exact: true })).toHaveCount(0);
  });

  test("creates edits and deletes a task", async ({ page }) => {
    await openProjectAtlas(page);
    await openProjectTab(page, "Tasks");

    await page.getByRole("button", { name: "Add Task" }).click();
    await page.getByPlaceholder("Task title").fill("Smoke Task");
    await page.getByRole("button", { name: "Create" }).click();

    const row = page.locator(".row-hover").filter({ hasText: "Smoke Task" }).first();
    await expect(row).toBeVisible();
    await row.click();
    await expect(page.getByText("Edit: Smoke Task")).toBeVisible();
    await page.getByPlaceholder("Task title").fill("Smoke Task Updated");
    await page.getByRole("button", { name: "Save" }).click();
    await expect(page.getByText("Task \"Smoke Task Updated\" updated")).toBeVisible();

    const updatedRow = page.locator(".row-hover").filter({ hasText: "Smoke Task Updated" }).first();
    await expect(updatedRow).toBeVisible();
    await updatedRow.click();
    await expect(page.getByText("Edit: Smoke Task Updated")).toBeVisible();

    await page.getByRole("button", { name: "Delete" }).last().click();
    await expect(page.locator(".row-hover").filter({ hasText: "Smoke Task Updated" })).toHaveCount(0);
  });

  test("adds edits and removes a member", async ({ page }) => {
    await openProjectAtlas(page);
    await openProjectTab(page, "Members");

    await page.getByRole("button", { name: "Add", exact: true }).click();
    await page.getByPlaceholder("Jane Doe").fill("Smoke Member");
    await page.getByPlaceholder("jane@company.com").fill("smoke-member@example.com");
    await page.getByRole("button", { name: "Add Member" }).click();

    const memberRow = page.locator(".row-hover").filter({ hasText: "Smoke Member" }).first();
    await expect(memberRow).toBeVisible();
    await memberRow.click();

    await page.getByRole("button", { name: "Edit" }).last().click();
    await expect(page.getByText("Edit Member")).toBeVisible();
    await page.locator("select").filter({ hasText: "Admin" }).selectOption("Viewer");
    await page.getByRole("button", { name: "Save" }).click();
    await expect(page.getByText("Smoke Member updated")).toBeVisible();

    await page.getByRole("button", { name: "Remove" }).last().click();
    await expect(page.locator(".row-hover").filter({ hasText: "Smoke Member" })).toHaveCount(0);
  });

  test("imports task member and holiday csv files", async ({ page }) => {
    await openProjectAtlas(page);

    await page.getByRole("button", { name: "CSV" }).first().click();
    await page.locator("label").filter({ hasText: "Import Holidays" }).locator('input[type="file"]').setInputFiles({
      name: "holidays.csv",
      mimeType: "text/csv",
      buffer: Buffer.from("Date (YYYY-MM-DD),Holiday Name,Region\n2026-12-31,Smoke Holiday,Custom\n"),
    });
    await expect(page.getByText("Imported 1 holiday")).toBeVisible();

    await openProjectTab(page, "Members");
    await page.getByRole("button", { name: "CSV" }).last().click();
    await page.locator("label").filter({ hasText: "Import Members" }).locator('input[type="file"]').setInputFiles({
      name: "members.csv",
      mimeType: "text/csv",
      buffer: Buffer.from("Name,Email,Role\nImported Member,imported@example.com,Member\n"),
    });
    await expect(page.locator(".row-hover").filter({ hasText: "Imported Member" }).first()).toBeVisible();

    await openProjectTab(page, "Tasks");
    await page.getByRole("button", { name: "CSV" }).last().click();
    await page.locator("label").filter({ hasText: "Import Tasks" }).locator('input[type="file"]').setInputFiles({
      name: "tasks.csv",
      mimeType: "text/csv",
      buffer: Buffer.from(
        "Task Name,Type,Group,Status,Priority,Start Date (DD/MM/YYYY),End Date (DD/MM/YYYY),Progress,Description,Assignee,Parent Task Name\nImported Task,Task,Planning,To Do,Normal,01/01/2026,03/01/2026,0,Smoke import,,\n"
      ),
    });
    await expect(page.locator(".row-hover").filter({ hasText: "Imported Task" }).first()).toBeVisible();
  });

  test("exports task member and holiday csv files", async ({ page }) => {
    await openProjectAtlas(page);

    await expectDownload(page, async () => {
      await page.getByRole("button", { name: "CSV" }).first().click();
      await page.getByText("Export Tasks", { exact: true }).click();
    }, "Project-Atlas-tasks.csv");

    await openProjectTab(page, "Members");
    await expectDownload(page, async () => {
      await page.getByRole("button", { name: "CSV" }).last().click();
      await page.getByText("Export Members", { exact: true }).click();
    }, "Project-Atlas-members.csv");

    await openProjectTab(page, "Holidays");
    await expect(page.getByText("Holidays & Leaves")).toBeVisible();
    await page.locator('input[type="file"]').setInputFiles({
      name: "holidays.csv",
      mimeType: "text/csv",
      buffer: Buffer.from("Date (YYYY-MM-DD),Holiday Name,Region\n2026-12-31,Smoke Export Holiday,Custom\n"),
    });
    await expect(page.getByText("Imported 1 holiday")).toBeVisible();
    await expectDownload(page, async () => {
      await page.getByRole("button", { name: "Export" }).click();
    }, "Project-Atlas-holidays.csv");
  });

  test("saves group changes and keeps task view rendering", async ({ page }) => {
    await openProjectAtlas(page);
    await openProjectTab(page, "Groups");

    await page.locator('input[placeholder*="Design"]').fill("Smoke Group");
    await page.locator("button").filter({ hasText: "+ Add" }).first().click();
    await expect(page.getByText("Smoke Group")).toBeVisible();
    await page.getByRole("button", { name: "Save Changes" }).click();
    await expect(page.getByText("Groups saved")).toBeVisible();

    await openProjectTab(page, "Tasks");
    await expect(page.getByRole("button", { name: "Add Task" })).toBeVisible();
  });

  test("adds edits and deletes a project", async ({ page }) => {
    await page.goto("/");
    await signInAsLocalUser(page);
    await page.getByRole("button", { name: "New Project" }).first().click();
    await expect(page.getByRole("heading", { name: "New Project" })).toBeVisible();

    await page.getByPlaceholder("e.g. Website Redesign").fill("Smoke Project");
    await page.getByRole("button", { name: "Create Project" }).click();

    await expect(page.getByRole("button", { name: "Add Task" })).toBeVisible();
    await expect(page.getByText('Project "Smoke Project" created')).toBeVisible();

    await page.getByRole("button", { name: "Edit" }).first().click();
    await expect(page.getByText("Edit Project")).toBeVisible();
    await page.getByPlaceholder("e.g. Website Redesign").fill("Smoke Project Updated");
    await page.getByRole("button", { name: "Save Changes" }).click();

    await expect(page.getByText('Project "Smoke Project Updated" saved')).toBeVisible();

    await page.getByRole("button", { name: "Delete" }).first().click();
    await expect(page.getByRole("heading", { name: "Projects" })).toBeVisible();
    await expect(page.locator(".proj-card").filter({ hasText: "Smoke Project Updated" })).toHaveCount(0);
  });

  test("anonymous boot lands on AuthGate", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByTestId("auth-gate")).toBeVisible();
    await expect(page.locator(".proj-card").filter({ hasText: "Project Atlas" })).toHaveCount(0);
  });

  test("signs in through AuthGate and signs out back to gate", async ({ page }) => {
    await page.goto("/");
    await signInAsLocalUser(page);
    await expect(page.getByTestId("auth-sign-out")).toBeVisible();
    await expect(page.getByText("Signed in").first()).toBeVisible();

    await page.getByTestId("auth-sign-out").click();
    await expect(page.getByTestId("auth-gate")).toBeVisible();
    await expect(page.getByTestId("auth-account")).toHaveCount(0);
  });

  test("shows validation error when auth gate submit is empty", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByTestId("auth-gate")).toBeVisible();
    await page.getByTestId("auth-submit").click();
    await expect(page.getByTestId("auth-error")).toBeVisible();
    await expect(page.getByTestId("auth-error")).toContainText("Email and password are required");
    await expect(page.getByTestId("auth-gate")).toBeVisible();
  });

  test("restores local session after reload", async ({ page }) => {
    await page.goto("/");
    await signInAsLocalUser(page);
    await page.reload();
    await expect(page.getByTestId("auth-gate")).toHaveCount(0);
    await expect(page.getByTestId("auth-account")).toBeVisible();
  });

  test("restores return-to project location after reload", async ({ page }) => {
    await openProjectAtlas(page);
    await openProjectTab(page, "Tasks");
    await expect(page.getByRole("button", { name: "Add Task" })).toBeVisible();

    await page.evaluate(() => {
      sessionStorage.setItem(
        "ganttflow.auth.returnTo",
        JSON.stringify({ navPage: "project", activePage: "tasks", projectId: "p1" })
      );
    });
    await page.reload();
    await expect(page.getByTestId("auth-account")).toBeVisible();
    await expect(page.getByRole("button", { name: "Add Task" })).toBeVisible();
  });

  test("viewer hides delete/member manage/import and disables writes", async ({ page }) => {
    await openProjectAtlas(page, { email: "viewer@ganttflow.local" });

    await expect(page.getByTestId("project-new")).toBeDisabled();
    await expect(page.getByTestId("project-new")).toHaveAttribute("title", /don't have permission/i);
    await expect(page.getByTestId("project-delete")).toHaveCount(0);
    await expect(page.getByTestId("project-edit")).toBeDisabled();
    await expect(page.getByTestId("project-edit")).toHaveAttribute("title", /don't have permission/i);

    const addTask = page.getByTestId("project-add-task");
    await expect(addTask).toBeDisabled();
    await expect(addTask).toHaveAttribute("title", /don't have permission/i);

    await page.keyboard.press("n");
    await expect(page.getByPlaceholder("Task title")).toHaveCount(0);

    await page.getByRole("button", { name: "CSV" }).first().click();
    await expect(page.getByText("Import Tasks")).toHaveCount(0);
    await expect(page.getByText("Tasks Template")).toHaveCount(0);
    await expect(page.getByText("Import Members")).toHaveCount(0);
    await expect(page.getByText("Import Holidays")).toHaveCount(0);
    await expect(page.getByText("Export Tasks")).toBeVisible();
    await expectDownload(page, async () => {
      await page.getByText("Export Tasks", { exact: true }).click();
    }, "Project-Atlas-tasks.csv");

    await openProjectTab(page, "Members");
    await expect(page.getByTestId("member-add")).toHaveCount(0);
    await expect(page.getByTestId("project-collaborators")).toBeVisible();
    await expect(page.getByTestId("collaborator-invite")).toHaveCount(0);
    await page.locator(".row-hover").first().click();
    await expect(page.getByRole("button", { name: "Remove" })).toHaveCount(0);
    await expect(page.getByRole("button", { name: "+ Add Leave" })).toHaveCount(0);

    await openProjectTab(page, "Groups");
    const addGroup = page.getByTestId("settings-add-group");
    await expect(addGroup).toBeDisabled();
    await expect(addGroup).toHaveAttribute("title", /don't have permission/i);
    await expect(page.getByRole("button", { name: "Rename" }).first()).toBeDisabled();

    await openProjectTab(page, "Holidays");
    await expect(page.getByTestId("holiday-csv-import-input")).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Import" })).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Export" })).toBeVisible();
  });

  test("editor can edit tasks and settings but not delete or manage members", async ({ page }) => {
    await openProjectAtlas(page, { email: "editor@ganttflow.local" });

    await expect(page.getByTestId("project-new")).toBeEnabled();
    await expect(page.getByTestId("project-delete")).toHaveCount(0);
    await expect(page.getByTestId("project-edit")).toBeEnabled();
    await expect(page.getByTestId("project-add-task")).toBeEnabled();

    await page.getByRole("button", { name: "CSV" }).first().click();
    await expect(page.getByText("Import Tasks")).toBeVisible();
    await expect(page.getByText("Export Tasks")).toBeVisible();
    await page.getByRole("button", { name: "CSV" }).first().click();

    await openProjectTab(page, "Members");
    await expect(page.getByTestId("member-add")).toHaveCount(0);
    await expect(page.getByTestId("collaborator-invite")).toHaveCount(0);

    await openProjectTab(page, "Tasks");
    await page.getByTestId("project-add-task").click();
    await page.getByPlaceholder("Task title").fill("Editor Smoke Task");
    await page.getByRole("button", { name: "Create" }).click();
    await expect(page.locator(".row-hover").filter({ hasText: "Editor Smoke Task" }).first()).toBeVisible();

    await openProjectTab(page, "Groups");
    const groupName = "EditorSmokeGroup";
    await page.getByPlaceholder("e.g. Design, Backend, Release…").fill(groupName);
    await page.getByTestId("settings-add-group").click();
    await expect(page.getByText(groupName, { exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Save Changes" }).click();
    await expect(page.getByText("Groups saved").first()).toBeVisible();
  });

  test("owner invites updates and removes a collaborator", async ({ page }) => {
    await openProjectAtlas(page);
    await openProjectTab(page, "Members");

    await expect(page.getByTestId("project-collaborators")).toBeVisible();
    await page.getByTestId("collaborator-invite-email").fill("invite.smoke@example.com");
    await page.getByTestId("collaborator-invite-role").selectOption("viewer");
    await page.getByTestId("collaborator-invite-submit").click();
    await expect(page.getByText("Invite added")).toBeVisible();
    await expect(page.getByTestId("collaborator-row-invite.smoke@example.com")).toBeVisible();

    await page.getByTestId("collaborator-role-invite.smoke@example.com").selectOption("editor");
    await expect(page.getByText("Role updated")).toBeVisible();

    await page.getByTestId("collaborator-remove-invite.smoke@example.com").click();
    await expect(page.getByText("Access removed")).toBeVisible();
    await expect(page.getByTestId("collaborator-row-invite.smoke@example.com")).toHaveCount(0);
  });
});
