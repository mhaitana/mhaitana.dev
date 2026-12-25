import path from "node:path";
import { expect, test } from "@playwright/test";
import { readGitHubSnapshot } from "../../lib/github-snapshot";
import {
  mergeActivity, selectFeaturedRepos, summariseActivity, summariseContributions, summarisePrivateActivity,
} from "../../lib/github-worklog";

// The saved data changes every week, so expectations come from it, not from fixed names or dates.
const saved = readGitHubSnapshot(path.join(process.cwd(), "lib", "github-data.json"), "mhaitana");
const featured = selectFeaturedRepos(saved.repos).slice(0, 3);
const others = saved.repos.filter((repo) => !featured.includes(repo));
const activity = mergeActivity(summariseActivity(saved.events), summarisePrivateActivity(saved.privateActivity ?? [])).slice(0, 20);
const months = summariseContributions(saved.contributionCalendar ?? { totalContributions: 0, weeks: [] });

test("Projects puts original tools first and reveals additional repositories by keyboard", async ({ page }) => {
  test.skip(!featured.length || !others.length, "The saved data has no additional repositories");
  await page.goto("/github");
  const main = page.getByRole("main");
  await expect(main.locator("article:visible").getByRole("heading")).toHaveText(featured.map((repo) => repo.name));
  const summary = main.locator("summary").filter({ hasText: "More public repositories" });
  const disclosure = summary.locator("..");
  await summary.focus();
  await page.keyboard.press("Enter");
  await expect(disclosure).toHaveAttribute("open", "");
  await expect(disclosure.getByRole("link", { name: `${others[0].name} on GitHub`, exact: true })).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(disclosure).not.toHaveAttribute("open", "");
  await expect(summary).toBeFocused();
});

test("Projects groups repeated events and makes earlier activity optional", async ({ page }) => {
  test.skip(activity.length <= 4, "The saved data has no earlier activity");
  await page.goto("/github");
  const earlier = page.locator("main summary").filter({ hasText: "View earlier activity" });
  const disclosure = earlier.locator("..");
  const activitySection = page.locator("section").filter({ has: page.getByRole("heading", { name: "Recent work" }) });
  await expect(activitySection.locator("ol").first().locator("li")).toHaveCount(4);
  await expect(disclosure.locator("ol li")).toHaveCount(activity.length - 4);
  await expect(disclosure.locator("ol")).toBeHidden();
  await earlier.focus();
  await page.keyboard.press("Space");
  await expect(disclosure.locator("ol")).toBeVisible();
  await expect(earlier).toBeFocused();
});

test("Private work is counted without a name or a link", async ({ page }) => {
  test.skip(!activity.some((row) => !("repo" in row)), "The saved data has no private activity");
  await page.goto("/github");
  const rows = page.locator("main ol li").filter({ hasText: "Private repositories" });
  await expect(rows).toHaveCount(activity.filter((row) => !("repo" in row)).length);
  await expect(rows.getByRole("link", { includeHidden: true })).toHaveCount(0);
  await expect(page.getByText("Private repositories are counted but not named.")).toBeVisible();
});

test("Contribution history offers a mobile summary and one keyboard-accessible table", async ({ page }) => {
  await page.goto("/github");
  const figure = page.locator("main figure");
  const chart = figure.locator("svg:has(rect)");
  await expect(figure.locator('[tabindex="0"]')).toHaveCount(0);
  await expect(chart).toBeVisible();
  await expect(chart).toHaveAttribute("focusable", "false");
  const summary = figure.locator("summary");
  await summary.focus();
  await page.keyboard.press("Enter");
  await expect(figure.getByRole("table")).toBeVisible();
  await expect(figure.getByRole("columnheader", { name: "Month", exact: true })).toBeVisible();
  await expect(figure.getByRole("columnheader", { name: "Active days", exact: true })).toBeVisible();
  await expect(figure.getByRole("rowheader")).toHaveCount(months.length);
  await expect(figure.getByRole("rowheader").last()).toContainText(months[months.length - 1].month.slice(0, 4));
  await page.keyboard.press("Tab");
  await expect(summary).not.toBeFocused();

  await page.setViewportSize({ width: 320, height: 850 });
  await expect(chart).toBeHidden();
  await expect(figure.getByText("Latest six recorded months")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("Projects disclosures and saved projects work without JavaScript or GitHub access", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 375, height: 900 } });
  const page = await context.newPage();
  await page.route("https://**.github.com/**", (route) => route.abort());
  await page.goto("/github");
  await expect(page.getByRole("heading", { name: "Featured public projects", exact: true })).toBeVisible();
  await expect(page.getByText(/Snapshot saved/)).toBeVisible();
  const summary = page.locator("main figure summary");
  await summary.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("main figure").getByRole("table")).toBeVisible();
  await context.close();
});
