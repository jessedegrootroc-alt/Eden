import { test, expect } from "@playwright/test";

test("library toont geseede kaarten en tabs", async ({ page }) => {
  await page.goto("/library");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("bibliotheek");
  await expect(page.getByText("Hoe je een hook schrijft")).toBeVisible();
  await page.getByRole("tab", { name: "Highlights" }).click();
  await expect(page.getByText("Je consistentie telt meer")).toBeVisible();
});

test("zoeken filtert en toont lege staat", async ({ page }) => {
  await page.goto("/library?tab=cards");
  await page.getByLabel("Zoek in je bibliotheek").fill("zzzzgeenresultaat");
  await expect(page.getByText("Niets gevonden")).toBeVisible();
});

test("ongeldige link geeft foutmelding", async ({ page }) => {
  await page.goto("/library");
  await page.getByLabel("Link om op te slaan").fill("geen url met spaties");
  await page.getByRole("button", { name: "Bewaar" }).click();
  await expect(page.getByRole("alert")).toBeVisible();
});
