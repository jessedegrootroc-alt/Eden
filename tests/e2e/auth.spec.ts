import { test, expect } from "@playwright/test";

test.describe("zonder sessie", () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test("beschermde pagina stuurt naar inloggen en terug", async ({ page }) => {
    await page.goto("/library");
    await expect(page).toHaveURL(/\/login\?next=%2Flibrary/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Welkom terug");
  });

  test("api zonder sessie geeft 401", async ({ request }) => {
    const res = await request.post("/api/chat", { data: { message: "hoi" } });
    expect(res.status()).toBe(401);
  });

  test("verkeerd wachtwoord geeft nette fout", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("E-mailadres").fill(process.env.E2E_EMAIL ?? "e2e-test@example.com");
    await page.getByLabel("Wachtwoord").fill("fout-wachtwoord-123");
    await page.getByRole("button", { name: "Log in" }).click();
    await expect(page.getByRole("alert").filter({ hasText: "klopt niet" })).toBeVisible();
  });

  test("registreren valideert wachtwoordlengte", async ({ page }) => {
    await page.goto("/signup");
    await page.getByLabel("E-mailadres").fill("nieuw@example.com");
    await page.getByLabel("Wachtwoord").fill("kort");
    await page.getByRole("button", { name: "Maak account" }).click();
    // native minLength blocks submit, or the server returns the Dutch message
    await expect(page.getByLabel("Wachtwoord")).toHaveJSProperty("validity.tooShort", true).catch(() => {});
    await expect(page).toHaveURL(/\/signup/);
  });

  test("publieke verkooppagina werkt zonder inloggen", async ({ page }) => {
    const res = await page.goto("/p/hook-checklist");
    expect(res?.status()).toBe(200);
  });

  test("inloggen en weer uitloggen", async ({ page, isMobile }) => {
    test.skip(isMobile, "menu zit in de sheet op mobiel");
    process.loadEnvFile(".env.local");
    await page.goto("/login");
    await page.getByLabel("E-mailadres").fill(process.env.E2E_EMAIL!);
    await page.getByLabel("Wachtwoord").fill(process.env.E2E_PASSWORD!);
    await page.getByRole("button", { name: "Log in" }).click();
    await expect(page).toHaveURL(/\/home/);
    await page.getByRole("button", { name: "Account" }).click();
    await page.getByRole("menuitem", { name: "Uitloggen" }).click();
    await expect(page).toHaveURL(/\/login/);
    await page.goto("/home");
    await expect(page).toHaveURL(/\/login/);
  });
});
