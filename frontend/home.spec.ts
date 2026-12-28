import { expect, test } from "@playwright/test";

test("renders the preview", async ({ page }) => {
  await page.goto((process.env.FRONTEND_URL || "http://127.0.0.1:3000") + "/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "See Beyond",
  );
});
