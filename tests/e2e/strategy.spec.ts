import { test, expect, type Page } from "@playwright/test";

async function reset(page: Page) {
  await page.goto("/strategy");
  const btn = page.getByRole("button", { name: "Opnieuw beginnen" });
  await expect(btn.or(page.getByRole("button", { name: "Start" }))).toBeVisible();
  if (await btn.isVisible()) {
    page.once("dialog", (d) => d.accept());
    await btn.click();
    await expect(page.getByRole("button", { name: "Start" })).toBeVisible();
  }
}

test("wizard leidt naar pijlers (voorbeeld zonder AI-sleutel) en onderwerp toevoegen", async ({ page }) => {
  await reset(page);
  await page.getByRole("button", { name: "Start" }).click();
  await page.getByLabel("Waar gaat je content over?").fill("webdesign voor freelancers");
  await page.getByRole("button", { name: "Volgende" }).click();
  await page.getByLabel("Voor wie maak je het?").fill("starters zonder portfolio");
  await page.getByRole("button", { name: "Volgende" }).click();
  await page.getByRole("radio", { name: "Meer klanten" }).click();
  await page.getByRole("button", { name: "Volgende" }).click();
  await page.getByRole("button", { name: "LinkedIn" }).click();
  await page.getByRole("button", { name: "Volgende" }).click();
  await page.getByRole("radio", { name: "Praktisch en direct" }).click();
  await page.getByRole("button", { name: "Volgende" }).click();
  await page.getByRole("radio", { name: "2 tot 5 uur" }).click();
  await page.getByRole("button", { name: "Maak mijn strategie" }).click();

  const useExample = page.getByRole("button", { name: "Gebruik voorbeeldstrategie" });
  await useExample.waitFor({ timeout: 20000 }).then(() => useExample.click()).catch(() => {}); // only without AI key

  await expect(page.getByRole("heading", { level: 1 })).toContainText("contentstrategie");
  await expect(page.getByRole("region", { name: /Pijler/ })).toHaveCount(3);

  const first = page.getByRole("region", { name: /Pijler/ }).first();
  await first.getByRole("button", { name: "Onderwerp toevoegen" }).click();
  await first.getByLabel("Titel van het onderwerp").fill("Mijn testonderwerp");
  await first.getByRole("button", { name: "Voeg toe" }).click();
  await expect(page.getByText("Mijn testonderwerp")).toBeVisible();

  await reset(page);
});

test("wizard valideert en toont intro", async ({ page }) => {
  await reset(page);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("contentstrategie");
  await page.getByRole("button", { name: "Start" }).click();
  await expect(page.getByRole("button", { name: "Volgende" })).toBeDisabled();
});
