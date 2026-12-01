import { test, expect } from "@playwright/test";

async function openSeedBoard(page: import("@playwright/test").Page) {
  await page.goto("/home");
  const link = page.getByRole("link", { name: "Content-ideeën" }).first();
  await link.click();
  await expect(page.getByRole("heading", { level: 1, name: "Content-ideeën" })).toBeVisible();
}

test.describe("boards", () => {
  test.describe.configure({ mode: "serial" });
  test.skip(({ isMobile }) => isMobile, "sidebar is a sheet on mobile; desktop covers the flow");

  test("board toont kolommen, kaarten en notitie", async ({ page }) => {
    await openSeedBoard(page);
    await expect(page.getByRole("region", { name: "Kolom Ideeën" })).toContainText("Serie: mijn eerste 100 klanten");
    await expect(page.getByRole("region", { name: "Wat hier thuishoort" })).toBeVisible();
    await expect(page.getByRole("toolbar", { name: "Board-gereedschap" })).toBeVisible();
  });

  async function drag(page: import("@playwright/test").Page, card: string, toColumn: string) {
    const handle = page.getByRole("button", { name: `Versleep ${card}` });
    const target = page.getByRole("region", { name: `Kolom ${toColumn}` }).getByRole("list");
    const h = (await handle.boundingBox())!;
    const t = (await target.boundingBox())!;
    await page.mouse.move(h.x + h.width / 2, h.y + h.height / 2);
    await page.mouse.down();
    await page.mouse.move(h.x + 20, h.y + 20, { steps: 5 });
    await page.mouse.move(t.x + t.width / 2, t.y + 10, { steps: 15 });
    await page.mouse.up();
  }

  test("kaart slepen met muis naar andere kolom en terug blijft bewaard", async ({ page }) => {
    await openSeedBoard(page);
    const card = "Waarom ik stopte met plannen";
    await drag(page, card, "Uitwerken");
    await expect(page.getByRole("region", { name: "Kolom Uitwerken" })).toContainText(card);
    await expect(async () => {
      await page.reload();
      await expect(page.getByRole("region", { name: "Kolom Uitwerken" })).toContainText(card, { timeout: 2000 });
    }).toPass({ timeout: 15000 });
    await drag(page, card, "Ideeën");
    await expect(async () => {
      await page.reload();
      await expect(page.getByRole("region", { name: "Kolom Ideeën" })).toContainText(card, { timeout: 2000 });
    }).toPass({ timeout: 15000 });
  });

  test("toetsenbord: kaart naar rechts verplaatsen", async ({ page }) => {
    await openSeedBoard(page);
    const card = "Serie: mijn eerste 100 klanten";
    await page.getByRole("button", { name: `Versleep ${card}` }).focus();
    await page.keyboard.press("Space");
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("Space");
    await expect(page.getByRole("region", { name: "Kolom Uitwerken" })).toContainText(card);
    await expect(async () => {
      await page.reload();
      await expect(page.getByRole("region", { name: "Kolom Uitwerken" })).toContainText(card, { timeout: 2000 });
    }).toPass({ timeout: 15000 });
  });

  test("kaart toevoegen, bewerken en verwijderen", async ({ page }) => {
    await openSeedBoard(page);
    const col = page.getByRole("region", { name: "Kolom Klaar om te posten" });
    await col.getByRole("button", { name: "Kaart toevoegen" }).click();
    await col.getByLabel("Nieuwe kaart in Klaar om te posten").fill("Testkaart e2e");
    await col.getByRole("button", { name: "Voeg toe" }).click();
    await expect(col).toContainText("Testkaart e2e");
    await col.getByRole("button", { name: /^Testkaart e2e/ }).click();
    const dialog = page.getByRole("dialog");
    await dialog.getByLabel("Tekst").fill("Notitie via e2e");
    await dialog.getByRole("button", { name: "Opslaan" }).click();
    await expect(col).toContainText("Notitie via e2e");
    await col.getByRole("button", { name: /^Testkaart e2e/ }).click();
    page.once("dialog", (d) => d.accept());
    await page.getByRole("dialog").getByRole("button", { name: "Verwijder" }).click();
    await expect(col).not.toContainText("Testkaart e2e");
  });

  test("nieuw board via sjabloon", async ({ page }) => {
    await page.goto("/boards/new?template=Hooks");
    await page.getByRole("button", { name: "Maak board" }).click();
    await expect(page).toHaveURL(/\/boards\/[0-9a-f-]{36}$/);
    await expect(page.getByRole("region", { name: "Kolom Winnaars" })).toBeVisible();
    page.once("dialog", (d) => d.accept());
    await page.getByRole("button", { name: "Board-instellingen" }).click();
    await page.getByRole("button", { name: "Verwijder board" }).click();
    await expect(page).toHaveURL(/\/home$/);
  });

  test("onbekend board geeft nette melding", async ({ page }) => {
    await page.goto("/boards/00000000-0000-4000-8000-000000000000");
    await expect(page.getByText("Dit board bestaat niet")).toBeVisible();
  });
});
