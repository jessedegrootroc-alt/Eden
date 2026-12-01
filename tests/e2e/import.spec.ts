import { test, expect } from "@playwright/test";

const kindle = `Atomic Habits (James Clear)
- Your Highlight on page 12 | Location 100-101 | Added on Monday, 1 January 2024 10:00:00

E2E-highlight over kleine gewoontes die zich opstapelen.
==========
Atomic Habits (James Clear)
- Your Bookmark on page 13 | Location 110 | Added on Monday, 1 January 2024 10:05:00

==========
`;
const readwise = `Highlight,Book Title,Book Author,Note,Tags\n"E2E readwise ""quote"", met komma",Deep Work,Cal Newport,mijn notitie,focus\n`;

test.describe("highlights importeren", () => {
  test.describe.configure({ mode: "serial" });

  test("Kindle My Clippings.txt (bladwijzers worden overgeslagen)", async ({ page }) => {
    await page.goto("/library?tab=highlights");
    await page.locator('input[type=file][aria-label*="Kindle"]').setInputFiles({ name: "My Clippings.txt", mimeType: "text/plain", buffer: Buffer.from(kindle) });
    await expect(page.getByRole("status").filter({ hasText: "highlights toegevoegd" })).toContainText(/[01] highlights/); // 0 when an earlier run already imported it
    await expect(page.getByText("E2E-highlight over kleine gewoontes").first()).toBeVisible();
    // importing again adds nothing
    await page.locator('input[type=file][aria-label*="Kindle"]').setInputFiles({ name: "My Clippings.txt", mimeType: "text/plain", buffer: Buffer.from(kindle) });
    await expect(page.getByRole("status").filter({ hasText: "highlights toegevoegd" })).toContainText("0 highlights");
  });

  test("Readwise CSV met aanhalingstekens en komma's", async ({ page }) => {
    await page.goto("/library?tab=highlights");
    await page.locator('input[type=file][aria-label*="Readwise"]').setInputFiles({ name: "readwise.csv", mimeType: "text/csv", buffer: Buffer.from(readwise) });
    await expect(page.getByRole("status").filter({ hasText: "highlights toegevoegd" })).toContainText(/[01] highlights/);
    await expect(page.getByText('E2E readwise "quote", met komma').first()).toBeVisible();
  });

  test("fout bij leeg of verkeerd bestand", async ({ page }) => {
    await page.goto("/library");
    await page.locator('input[type=file][aria-label*="Kindle"]').setInputFiles({ name: "x.txt", mimeType: "text/plain", buffer: Buffer.from("dit is geen clippings-bestand") });
    await expect(page.getByRole("alert").filter({ hasText: "Geen highlights gevonden" })).toBeVisible();
  });
});
