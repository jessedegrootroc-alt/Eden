import { test, expect } from "@playwright/test";

const routes = ["/home", "/library", "/discover", "/strategy", "/publish", "/chat", "/chat/memory", "/store", "/store/products", "/settings", "/integrations", "/refer"];

for (const r of routes) {
  test(`route ${r} renders in shell`, async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem("webjoy.joyIntro.v1", "1")); // the intro modal hides the page from the a11y tree
    const res = await page.goto(r);
    expect(res?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });
}

test("mode switcher swaps navigation", async ({ page, isMobile }) => {
  test.skip(isMobile, "sidebar is a sheet on mobile");
  await page.addInitScript(() => localStorage.setItem("webjoy.joyIntro.v1", "1")); // intro modal would hide the sidebar from the a11y tree
  await page.goto("/home");
  await expect(page.getByRole("link", { name: "Bibliotheek" })).toBeVisible();
  await page.getByRole("tab", { name: "Store" }).click();
  await expect(page.getByRole("link", { name: "Producten" })).toBeVisible();
  await page.getByRole("tab", { name: "Chat" }).click();
  await expect(page.getByRole("link", { name: "Geheugen" })).toBeVisible();
});

test("nepmenu-items zijn weg uit de navigatie", async ({ page, isMobile }) => {
  test.skip(isMobile, "sidebar is a sheet on mobile");
  await page.addInitScript(() => localStorage.setItem("webjoy.joyIntro.v1", "1"));
  await page.goto("/store");
  for (const label of ["Site", "E-mail", "Auto-DM", "Marketing", "Agenda"]) await expect(page.getByRole("link", { name: label, exact: true })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Producten" })).toBeVisible();
  await page.goto("/home");
  await expect(page.getByRole("link", { name: "Community" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Mobiele app" })).toHaveCount(0);
});

test("onbekende pagina geeft een 404", async ({ request }) => {
  expect((await request.get("/community")).status()).toBe(404);
});
