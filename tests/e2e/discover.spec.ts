import { test, expect } from "@playwright/test";

test("discover toont feed met badges", async ({ page }) => {
  await page.goto("/discover");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("viraal");
  await expect(page.getByText("Mijn eerste 1.000 volgers")).toBeVisible();
  await expect(page.getByText("70×").first()).toBeVisible();
});

test("filter op platform en lege staat", async ({ page }) => {
  await page.goto("/discover?platform=youtube");
  await expect(page.getByText("Ik testte 5 AI-tools")).toBeVisible();
  await page.goto("/discover?q=zzzgeenresultaat");
  await expect(page.getByText("Geen posts gevonden")).toBeVisible();
});

test("creators en lijsten zijn beschikbaar", async ({ page }) => {
  await page.goto("/discover?view=lists");
  await expect(page.getByLabel("Naam van de nieuwe lijst")).toBeVisible();
  await page.goto("/discover?view=creators");
  await expect(page.getByText("@lottemaakt")).toBeVisible();
});

test("post opslaan verschijnt in bibliotheek en kan weer weg", async ({ page }) => {
  await page.goto("/discover?q=2-minuten-regel");
  const btn = page.getByRole("button", { name: "Bewaar in bibliotheek" });
  await btn.click();
  await expect(page.getByRole("button", { name: "Verwijder uit bibliotheek" })).toBeVisible();
  await expect(async () => {
    await page.goto("/library?tab=social");
    await expect(page.getByText("De 2-minuten-regel").first()).toBeVisible({ timeout: 2000 });
  }).toPass({ timeout: 15000 });
  await expect(page.getByText("De 2-minuten-regel").first()).toBeVisible();
  await page.goto("/discover?q=2-minuten-regel");
  await page.getByRole("button", { name: "Verwijder uit bibliotheek" }).click();
  // the UI is optimistic: reload to prove the server really removed it
  await expect(async () => {
    await page.reload();
    await expect(page.getByRole("button", { name: "Bewaar in bibliotheek" })).toBeVisible({ timeout: 2000 });
  }).toPass({ timeout: 15000 });
});
