import { expect, test } from "@playwright/test";

test("homepage opens the dashboard without a demo sign-in link", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  await page.goto((process.env.FRONTEND_URL || "http://127.0.0.1:3000") + "/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "See Beyond",
  );
  await expect(page.getByText(/sign in to demo/i)).toHaveCount(0);
  await page.getByRole("link", { name: "Open Dashboard" }).click();
  await expect(page).toHaveURL(/\/dashboard\/?$/);
  await expect(
    page.getByRole("heading", { name: "Overview", exact: true, level: 1 }),
  ).toBeVisible();
  expect(errors).toEqual([]);
});
