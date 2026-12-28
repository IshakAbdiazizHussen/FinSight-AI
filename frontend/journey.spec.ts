import { expect, test, type Page } from "@playwright/test";
const base = process.env.FRONTEND_URL || "http://127.0.0.1:3000";
async function seek(page: Page, p: number) {
  await page.evaluate(
    (value) =>
      window.scrollTo({
        top:
          (document.querySelector("#story")!.clientHeight - innerHeight) *
          value,
        behavior: "instant",
      }),
    p,
  );
  await expect
    .poll(() =>
      page
        .locator(".meter i")
        .evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).a),
    )
    .toBeCloseTo(p, 3);
}
const scale = (page: Page) =>
  page
    .locator(".camera")
    .evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).a);
test.describe("FinSight pinned story", () => {
  test.describe.configure({ timeout: 90000 });
  test("scrubs the original timeline forward and backward", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    page.on("pageerror", (e) => errors.push(e.message));
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(base);
    await expect(page.locator("h1")).toBeVisible();
    await expect(page.locator(".stage")).toHaveCSS("position", "sticky");
    await expect(page.locator("#story")).toHaveCSS("height", "5760px");
    await seek(page, 0);
    expect(await scale(page)).toBe(1);
    await seek(page, 0.06);
    const head = page.locator(".headline");
    await expect(head).toHaveCSS("filter", /blur/);
    expect(
      await head.evaluate((e) => Number(getComputedStyle(e).opacity)),
    ).toBeCloseTo(0.5, 1);
    await seek(page, 0.19);
    expect(
      await page
        .locator(".vision .word")
        .first()
        .evaluate((e) => Number(getComputedStyle(e).opacity)),
    ).toBeGreaterThan(0);
    await expect(page.locator(".vision .word").last()).toHaveCSS(
      "opacity",
      "0",
    );
    await seek(page, 0.28);
    expect(await scale(page)).toBeCloseTo(1.115, 2);
    await expect(head).toBeHidden();
    await expect(page.locator(".vision .word").last()).toHaveCSS(
      "opacity",
      "1",
    );
    await seek(page, 0.54);
    await expect(page.locator(".spot").first()).toBeVisible();
    await expect(page.locator(".spot").last()).toHaveJSProperty("inert", true);
    await seek(page, 0.59);
    await page.getByRole("button", { name: /Cash balance/ }).click();
    await expect(page.locator("#value0")).toBeVisible();
    await seek(page, 0.8);
    expect(await scale(page)).toBeCloseTo(1.65, 2);
    await expect(page.locator(".number")).toHaveText("$23,549");
    expect(
      await page
        .locator(".glass polyline")
        .evaluate((el) => parseFloat(getComputedStyle(el).strokeDashoffset)),
    ).toBeCloseTo(0.8, 2);
    await seek(page, 0.94);
    await expect(page.locator(".number")).toHaveText("$82,420");
    await expect(page.locator(".features a").last()).toHaveCSS("opacity", "1");
    await seek(page, 0.28);
    await expect(page.locator(".vision")).toBeVisible();
    await seek(page, 0);
    await expect(head).toHaveCSS("opacity", "1");
    expect(await scale(page)).toBe(1);
    expect(errors).toEqual([]);
  });
  for (const width of [1440, 820, 390])
    test("numbered steps and Solutions at " + width, async ({ page }) => {
      await page.setViewportSize({
        width,
        height: width === 390 ? 844 : width === 820 ? 1180 : 900,
      });
      await page.goto(base);
      const links = page.locator("aside a");
      for (const index of [1, 2, 3, 4, 0]) {
        const link = links.nth(index);
        await link.focus();
        await page.keyboard.press("Enter");
        await expect(link).toHaveAttribute("aria-current", "step");
        await expect(
          page.locator(
            [".headline", ".vision", ".account", ".glass", "#scene5"][index],
          ),
        ).toBeInViewport();
        if (index === 3) {
          await expect(page.locator(".number")).toHaveText("$82,420");
          expect(await scale(page)).toBeCloseTo(
            width === 390 ? 1.36 : width === 820 ? 1.51 : 1.65,
            2,
          );
        }
        if (index === 4) {
          await expect(page.locator(".growth").first()).toHaveClass(/revealed/);
          await expect(page.locator(".metrics strong").first()).toHaveText(
            "+28.6%",
          );
          await expect(page.locator(".track")).toHaveCount(2);
        }
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth),
        ).toBeLessThanOrEqual(width);
      }
    });
  test("reduced motion provides stable scenes and all links", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(base);
    await expect(page.locator(".stage")).toHaveCSS("position", "relative");
    for (const id of [2, 3, 4, 5]) {
      await page
        .locator("aside a")
        .nth(id - 1)
        .click();
      await expect(page.locator("#scene" + id)).toBeInViewport();
    }
    await expect(page.locator(".track").first()).toHaveCSS(
      "animation-name",
      "none",
    );
    await expect(page.locator(".number")).toHaveText("$82,420");
    await expect(page.locator(".camera")).toHaveCSS("transform", "none");
  });
});
