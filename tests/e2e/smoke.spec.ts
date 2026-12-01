import { test, expect } from "@playwright/test";

test("root loads", async ({ page }) => {
  const res = await page.goto("/");
  expect(res?.status()).toBeLessThan(400);
});
