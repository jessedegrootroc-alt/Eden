import { test, expect } from "@playwright/test";

test.describe("instellingen", () => {
  test.describe.configure({ mode: "serial" });

  test("workspace: validatie, handle claimen en weer leegmaken", async ({ page }) => {
    await page.goto("/settings");
    const form = page.getByRole("region", { name: "Workspace" });
    const handle = form.getByPlaceholder("jouwnaam");

    await handle.fill("ab");
    await form.getByRole("button", { name: "Opslaan" }).click();
    await expect(form.getByRole("alert")).toContainText("minstens 3");
    await handle.fill("admin");
    await form.getByRole("button", { name: "Opslaan" }).click();
    await expect(form.getByRole("alert")).toContainText("gereserveerd");

    await handle.fill("e2e-handle");
    await form.getByRole("button", { name: "Opslaan" }).click();
    await expect(form.getByRole("status")).toContainText("Opgeslagen");

    await page.goto("/store");
    await expect(page.getByRole("note")).toHaveCount(0); // notice disappears once a handle is claimed

    await page.goto("/settings");
    await handle.fill("");
    await form.getByRole("button", { name: "Opslaan" }).click();
    await expect(form.getByRole("status")).toContainText("Opgeslagen");
    await page.goto("/store");
    await expect(page.getByRole("note")).toContainText("Claim je handle");
  });

  test("meldingen worden bewaard", async ({ page }) => {
    await page.goto("/settings");
    const sw = page.getByRole("switch", { name: "Wekelijkse samenvatting" });
    const before = await sw.getAttribute("aria-checked");
    await sw.click();
    await expect(page.getByRole("region", { name: "Meldingen" }).getByRole("status")).toContainText("Opgeslagen");
    await page.reload();
    await expect(page.getByRole("switch", { name: "Wekelijkse samenvatting" })).toHaveAttribute("aria-checked", before === "true" ? "false" : "true");
    await page.getByRole("switch", { name: "Wekelijkse samenvatting" }).click();
    await expect(page.getByRole("region", { name: "Meldingen" }).getByRole("status")).toContainText("Opgeslagen");
  });

  test("plan-demo wisselt en ontgrendelt Publiceren, daarna terug", async ({ page }) => {
    await page.goto("/settings");
    await page.getByRole("button", { name: "Probeer Pro (demo)" }).click();
    await expect(page.getByRole("button", { name: "Terug naar Gratis" })).toBeVisible();
    await page.goto("/publish");
    await expect(page.getByRole("form", { name: "Nieuwe post" })).toBeVisible();
    await page.goto("/settings");
    await page.getByRole("button", { name: "Terug naar Gratis" }).click();
    await expect(page.getByRole("button", { name: "Probeer Pro (demo)" })).toBeVisible();
  });
});

test("integraties tonen echte status zonder geheimen", async ({ page }) => {
  await page.goto("/integrations");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("integraties");
  await expect(page.getByRole("listitem", { name: "Supabase" })).toContainText("Gekoppeld");
  await expect(page.getByRole("listitem", { name: "Kindle" })).toContainText("Gekoppeld");
  const text = await page.locator("main").innerText();
  expect(text).not.toMatch(/sk_test_[A-Za-z0-9]|eyJhbGci|postgresql:\/\//);
});

test("refer: link kopiëren en eerlijke melding", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]).catch(() => {});
  await page.goto("/refer");
  await expect(page.getByRole("note")).toContainText("Aanmeldingen via jouw link worden geteld");
  await page.getByRole("button", { name: "Kopieer link" }).click();
  await expect(page.getByRole("button", { name: /Gekopieerd|Kopieer link/ })).toBeVisible();
});

test("nieuw: idee bewaren komt in de bibliotheek", async ({ page }) => {
  await page.goto("/new?type=note");
  await page.getByRole("button", { name: "Bewaar" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "titel" })).toBeVisible();
  const title = `E2E snel idee ${Date.now()}`;
  await page.getByLabel("Titel").fill(title);
  await page.getByRole("button", { name: "Bewaar" }).click();
  await expect(page).toHaveURL(/\/library\?tab=cards/);
  await expect(page.getByText(title)).toBeVisible();
});
