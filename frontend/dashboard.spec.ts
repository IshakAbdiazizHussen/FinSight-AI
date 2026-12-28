import { test, expect } from "@playwright/test";
const base = process.env.FRONTEND_URL || "http://127.0.0.1:3000";
for (const width of [1440, 820, 390]) {
  test("workspace navigation at " + width, async ({ page }) => {
    test.setTimeout(90000);
    await page.setViewportSize({ width, height: 900 });
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(base);
    await page.getByText("Open Dashboard").click();
    await expect(page.locator("h1")).toHaveText("Overview");
    const links = page.locator(".rail a");
    await expect(links).toHaveCount(15);
    for (let i = 0; i < 15; i++) {
      if (width < 761)
        await page.locator('header [aria-label="Toggle sidebar"]').click();
      const link = links.nth(i);
      const title = await link.getAttribute("title");
      await link.click();
      await expect(page.locator("h1")).toHaveText(title!);
      await expect(page.locator(".workspace .panel").first()).toBeVisible();
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
        title!,
      ).toBeLessThanOrEqual(width);
    }
    expect(errors).toEqual([]);
  });
}
test("demo login, theme, search, local review and visual answer", async ({
  page,
}) => {
  await page.goto(base + "/login");
  await page.getByText("Sign in to demo").click();
  await page.getByLabel("Light theme").click();
  await expect(page.locator("html")).toHaveClass("light");
  await page.locator('[title="Knowledge Search"]').click();
  await page.getByRole("searchbox").fill("invoices");
  await expect(page.locator("tbody tr")).toHaveCount(1);
  await page.locator('[title="Review & Approvals"]').click();
  await page.getByText("Request changes").click();
  await expect(page.getByRole("status")).toContainText("Changes requested");
  await page.locator('[title="AI Assistant"]').click();
  await page.getByText("Draw an expense pie chart").click();
  await expect(page.getByText("Thinking...")).toBeVisible();
  await expect(page.getByText("Operations · 65%")).toBeVisible();
  await page.getByText("Exit").click();
  await expect(page.locator("h1")).toHaveText("See Beyond the Numbers");
});
test("report previews follow selection and filtering", async ({ page }) => {
  await page.goto(base + "/dashboard/reports");
  await page.getByRole("button", { name: "Cash flow" }).click();
  await expect(page.getByText("Closing balance")).toBeVisible();
  await page.getByRole("searchbox").fill("variance");
  await expect(page.getByText("Download Budget variance")).toBeVisible();
  await page.getByRole("searchbox").fill("no record");
  await expect(page.getByText(/No matching records/)).toBeVisible();
});
