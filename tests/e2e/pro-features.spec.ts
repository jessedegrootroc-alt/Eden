import { test, expect } from "@playwright/test";
import postgres from "postgres";

process.loadEnvFile(".env.local");
async function setPlan(plan: "free" | "pro") {
  const sql = postgres(process.env.DATABASE_URL!, { max: 1 });
  await sql`update workspace set plan = ${plan} where id in (select m.workspace_id from member m join auth.users u on u.id = m.user_id where lower(u.email) = ${process.env.E2E_EMAIL!.toLowerCase()})`;
  await sql.end();
}

test.describe("pro: creators en lijsten", () => {
  test.describe.configure({ mode: "serial" });
  test.beforeAll(() => setPlan("pro"));
  test.afterAll(() => setPlan("free"));

  test("creators volgen en ontvolgen", async ({ page }) => {
    await page.goto("/discover?view=creators");
    const card = page.getByRole("listitem").filter({ hasText: "@lottemaakt" });
    await card.getByRole("button", { name: "Volg" }).click();
    await expect(card.getByRole("button", { name: "Je volgt" })).toBeVisible();
    await page.reload();
    await expect(page.getByRole("listitem").filter({ hasText: "@lottemaakt" }).getByRole("button", { name: "Je volgt" })).toBeVisible();
    await page.getByRole("listitem").filter({ hasText: "@lottemaakt" }).getByRole("button", { name: "Je volgt" }).click();
    await expect(page.getByRole("listitem").filter({ hasText: "@lottemaakt" }).getByRole("button", { name: "Volg" })).toBeVisible();
  });

  test("lijst maken, post toevoegen, bekijken en verwijderen", async ({ page }) => {
    await page.goto("/discover?view=lists");
    await page.getByLabel("Naam van de nieuwe lijst").fill("E2E-lijst");
    await page.getByRole("button", { name: "Maak lijst" }).click();
    await expect(page.getByText("E2E-lijst")).toBeVisible();

    await page.goto("/discover?q=2-minuten-regel");
    await page.getByRole("button", { name: "Voeg toe aan lijst" }).click();
    await page.getByRole("menuitem", { name: "E2E-lijst" }).click();

    await page.goto("/discover?view=lists");
    await expect(async () => { await page.reload(); await expect(page.getByRole("listitem").filter({ hasText: "E2E-lijst" })).toContainText("1 post", { timeout: 2000 }); }).toPass({ timeout: 15000 });
    await page.getByRole("link", { name: /E2E-lijst/ }).click();
    await expect(page.getByText("De 2-minuten-regel")).toBeVisible();

    await page.goto("/discover?view=lists");
    page.once("dialog", (d) => d.accept());
    await page.getByRole("button", { name: "Verwijder E2E-lijst" }).click();
    await expect(page.getByText("E2E-lijst")).toHaveCount(0);
  });
});

test.describe("updates, reacties en bijlagen", () => {
  test.beforeEach(({ page }) => page.addInitScript(() => localStorage.setItem("webjoy.joyIntro.v1", "1")));

  test("updates toont echte activiteit", async ({ page }) => {
    await page.goto("/chat/updates");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("gebeurde");
    await expect(page.getByRole("listitem").first()).toBeVisible();
  });

  test("reageren op een boardkaart", async ({ page, isMobile }) => {
    test.skip(isMobile, "desktop dekt de flow");
    await page.goto("/home");
    await page.getByRole("link", { name: "Content-ideeën" }).first().click();
    await page.getByRole("button", { name: /^Serie: mijn eerste 100 klanten/ }).click();
    const sheet = page.getByRole("dialog");
    await sheet.getByLabel("Schrijf een reactie").fill("E2E-reactie");
    await sheet.getByRole("button", { name: "Plaats" }).click();
    await expect(sheet.getByRole("region", { name: "Reacties" })).toContainText("E2E-reactie");
    await sheet.getByRole("button", { name: "Verwijder reactie" }).first().hover();
    await sheet.getByRole("button", { name: "Verwijder reactie" }).first().click();
    await expect(sheet.getByText("E2E-reactie")).toHaveCount(0);
  });

  test("tekstbestand bijvoegen in chat", async ({ page }) => {
    await page.goto("/chat");
    await page.locator('input[type=file][aria-label="Tekstbestand bijvoegen"]').setInputFiles({ name: "notities.txt", mimeType: "text/plain", buffer: Buffer.from("Mijn e2e notities over hooks") });
    await expect(page.getByLabel("Bericht aan Joy")).toHaveValue(/\[Bijlage: notities\.txt\]\nMijn e2e notities/);
  });
});
