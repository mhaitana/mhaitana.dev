import { expect, test } from "@playwright/test";

test("experience details announce the panel and follow keyboard toggles", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/about#experience");
  const role = page.locator("#experience-domain");
  const details = role.locator("details");
  const summary = details.locator("summary");
  const panel = role.locator("#experience-domain-details");
  await expect(role.getByRole("heading", { name: "Senior Software Engineer" })).toBeVisible();
  await expect(summary).toHaveAttribute("aria-controls", "experience-domain-details");
  await expect(summary).toHaveAttribute("aria-expanded", "true");
  await expect(summary).toHaveAccessibleName("Hide details for Domain");
  await expect(panel.getByText(/Architected and maintained a multi-client GraphQL BFF/)).toBeVisible();
  await summary.focus();
  await page.keyboard.press("Enter");
  await expect(summary).toHaveAttribute("aria-expanded", "false");
  await expect(summary).toHaveAccessibleName("Show details for Domain");
  await expect(panel).toBeHidden();
  await page.keyboard.press("Space");
  await expect(summary).toHaveAttribute("aria-expanded", "true");
  await expect(panel).toBeVisible();
  expect(errors).toEqual([]);
});

test("only the role with the most evidence starts open, and a single achievement has no toggle", async ({ page }) => {
  await page.goto("/about");
  await expect(page.locator("#experience details[open]")).toHaveCount(1);
  await expect(page.locator("#experience-domain details")).toHaveAttribute("open", "");
  await expect(page.locator("#experience-costar summary")).toHaveAttribute("aria-expanded", "false");
  await expect(page.locator("#experience-nz-army details")).toHaveCount(0);
});

test("experience disclosure remains operable without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 375, height: 900 } });
  const page = await context.newPage();
  await page.goto("/about#experience");
  const details = page.locator("#experience-domain details");
  const summary = details.locator("summary");
  await expect(page.locator("#experience-domain-details")).toBeVisible();
  await summary.focus();
  await page.keyboard.press("Enter");
  await expect(details).not.toHaveAttribute("open", "");
  await expect(summary).toHaveAccessibleName("Show details for Domain");
  await page.keyboard.press("Space");
  await expect(details).toHaveAttribute("open", "");
  await expect(summary).toHaveAccessibleName("Hide details for Domain");
  await context.close();
});
