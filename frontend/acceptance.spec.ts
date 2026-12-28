import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";
const base = process.env.FRONTEND_URL || "http://127.0.0.1:3000";
test("mobile drawer traps focus both ways and restores it", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(base + "/dashboard");
  const trigger = page.locator('header [aria-label="Toggle sidebar"]');
  const close = page.locator(".rail button");
  await trigger.focus();
  await page.keyboard.press("Space");
  await expect(close).toBeFocused();
  await expect(page.locator("main")).toHaveJSProperty("inert", true);
  await page.keyboard.press("Shift+Tab");
  await expect(page.locator(".rail a").last()).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(close).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  await expect(page.locator("main")).toHaveJSProperty("inert", false);
});
test("desktop rail opens and closes by keyboard", async ({ page }) => {
  await page.goto(base + "/dashboard");
  const trigger = page.locator(".rail button");
  await trigger.focus();
  await page.keyboard.press("Enter");
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Tab");
  await expect(page.locator(".rail a").first()).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
});
test("numbered links, favicon and reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(base);
  const links = page.locator("aside a");
  await expect(links).toHaveCount(5);
  for (let i = 0; i < 5; i++)
    await expect(links.nth(i)).toHaveAccessibleName(
      new RegExp("^" + (i + 1) + " "),
    );
  await expect(page.locator("html")).toHaveCSS("scroll-behavior", "auto");
  await expect(page.locator(".coin").first()).toHaveCSS(
    "animation-name",
    "none",
  );
  await page.getByLabel("Light theme").click();
  await expect(page.locator(".network")).toBeVisible();
  const icon = await page.request.get(base + "/favicon.ico");
  expect(icon.ok()).toBeTruthy();
  expect(icon.headers()["content-type"]).toContain("image/");
});
test("demo login prevents repeat submission while navigation is pending", async ({
  page,
}) => {
  await page.route("**/dashboard*", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 1500));
    await route.continue();
  });
  await page.goto(base + "/login");
  const submit = page.getByRole("button", { name: "Sign in to demo" });
  await expect(page.getByLabel("Password")).toHaveAttribute("readonly", "");
  await submit.click();
  await expect(submit).toBeDisabled();
  await expect(page.getByRole("status")).toHaveText("Opening demo workspace…");
  await expect(page).toHaveURL(base + "/dashboard");
});
test("synthetic data notices precede actions and travel with exported records", async ({
  page,
}) => {
  await page.goto(base + "/dashboard/approvals");
  await expect(page.locator(".notice")).toContainText("Demo only");
  await expect(page.locator(".workspace>p")).toContainText("Synthetic");
  const event = page.waitForEvent("download");
  await page.getByText("Export CSV").click();
  const download = await event;
  expect(download.suggestedFilename()).toContain("FinSight-demo");
  const records = (await readFile(await download.path(), "utf8")).split("\r\n");
  expect(records[0]).toContain("Data source");
  expect(records.length).toBeGreaterThan(1);
  for (const row of records.slice(1))
    expect(row).toMatch(/"FinSight demo - synthetic data"$/);
  await page.getByRole("button", { name: "DOC-012" }).click();
  await page.getByText("Approve preview").click();
  await expect(page.getByRole("status")).toContainText("Simulated result");
});
