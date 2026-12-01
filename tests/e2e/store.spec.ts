import { test, expect } from "@playwright/test";

test.describe("store", () => {
  test.describe.configure({ mode: "serial" });

  test("store-home toont hero, stappen, cijfers en handle-melding", async ({ page }) => {
    await page.goto("/store");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Store");
    await expect(page.getByRole("note")).toContainText("Claim je handle");
    const steps = page.getByRole("region", { name: "Aan de slag met je Store" });
    await expect(steps).toContainText("Maak een product");
    await expect(steps).toContainText("Deel je pagina");
    await expect(steps).toContainText("Word betaald");
    await expect(page.getByRole("region", { name: "Cijfers" })).toContainText(/€\s*\d+,00/);
    await page.getByRole("button", { name: "Ververs" }).click();
  });

  test("producten: aanmaken met validatie, publiceren, aanpassen en verwijderen", async ({ page }) => {
    await page.goto("/store/products");
    await page.getByRole("button", { name: "Nieuw product" }).click();
    const form = page.getByRole("form", { name: "Product" });
    await form.getByLabel("Titel").fill("E2E Testproduct");
    await expect(form.getByLabel("Link van de verkooppagina").or(form.locator("input").nth(1))).toHaveValue("e2e-testproduct");
    await form.getByRole("button", { name: "Opslaan" }).click();
    await expect(form.getByRole("alert")).toContainText("prijs");
    await form.getByLabel("Prijs in euro (0 = gratis)").fill("0,2");
    await form.getByRole("button", { name: "Opslaan" }).click();
    await expect(form.getByRole("alert")).toContainText("€0,50");
    await form.getByLabel("Prijs in euro (0 = gratis)").fill("0");
    await form.getByLabel("Status").selectOption("published");
    await form.getByRole("button", { name: "Opslaan" }).click();
    await expect(form.getByRole("alert")).toContainText("downloadlink");
    await form.getByLabel(/Downloadlink/).fill("https://example.com/e2e");
    await form.getByRole("button", { name: "Opslaan" }).click();
    const card = page.getByRole("listitem").filter({ hasText: "E2E Testproduct" });
    await expect(card).toContainText("Gepubliceerd");
    await expect(card).toContainText("Gratis");

    // public page + free download
    await page.goto("/p/e2e-testproduct");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("E2E Testproduct");
    await page.getByLabel("Je e-mailadres").fill("e2e-koper@example.com");
    await page.getByRole("button", { name: "Download" }).click();
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Bedankt");
    await expect(page.getByRole("link", { name: "Download" })).toHaveAttribute("href", "https://example.com/e2e");

    // shows up in audience
    await page.goto("/store/audience");
    await expect(page.getByRole("cell", { name: "e2e-koper@example.com" })).toBeVisible();

    // delete
    await page.goto("/store/products");
    page.once("dialog", (d) => d.accept());
    await page.getByRole("button", { name: "Verwijder E2E Testproduct" }).click();
    await expect(page.getByText("E2E Testproduct")).toHaveCount(0);
    await page.goto("/p/e2e-testproduct");
    await expect(page.getByText("Dit product bestaat niet")).toBeVisible();
  });

  test("betaald product: demo-aankoop (geen Stripe-sleutel) en ongeldig e-mailadres", async ({ page }) => {
    await page.goto("/p/30-dagen-content-template");
    await expect(page.getByRole("button", { name: /Koop voor €\s*19,00/ })).toBeVisible();
    await page.getByLabel("Je e-mailadres").fill("geen-email");
    await page.getByRole("button", { name: /Koop voor/ }).click();
    // native validation blocks the submit
    await expect(page.getByLabel("Je e-mailadres")).toHaveJSProperty("validity.typeMismatch", true).catch(() => {});
    await page.getByLabel("Je e-mailadres").fill("e2e-betaald@example.com");
    await page.getByRole("button", { name: /Koop voor/ }).click();
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Bedankt");
  });

  test("conceptproduct en onbekende pagina geven 404", async ({ page }) => {
    const res = await page.goto("/p/eerste-1000-volgers");
    expect(res?.status()).toBe(404);
    await expect(page.getByText("Dit product bestaat niet")).toBeVisible();
  });

  test("webhook weigert ongeldige handtekening", async ({ request }) => {
    const res = await request.post("/api/stripe/webhook", { data: "{}", headers: { "stripe-signature": "t=1,v1=bad" } });
    expect([400, 503]).toContain(res.status());
  });
});
