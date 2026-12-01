import { test, expect, type Page } from "@playwright/test";

const skipIntro = (page: Page) => page.addInitScript(() => localStorage.setItem("webjoy.joyIntro.v1", "1"));

test("intro-carousel doorloopt 6 stappen en komt niet terug", async ({ page }) => {
  await page.goto("/chat");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("Stap 1 van 6");
  for (let i = 0; i < 5; i++) await dialog.getByRole("button", { name: "Volgende" }).click();
  await expect(dialog).toContainText("Stap 6 van 6");
  await dialog.getByRole("button", { name: "Aan de slag" }).click();
  await expect(dialog).toBeHidden();
  await page.reload();
  await expect(page.getByRole("textbox", { name: "Bericht aan Joy" })).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("chat streamt een antwoord met bronnen uit de bibliotheek en wordt bewaard", async ({ page }) => {
  await skipIntro(page);
  await page.goto("/chat");
  await page.getByRole("textbox", { name: "Bericht aan Joy" }).fill("Welke hooks heb ik opgeslagen?");
  await page.getByRole("button", { name: "Verstuur" }).click();
  await expect(page).toHaveURL(/\/chat\/[0-9a-f-]{36}$/);
  await expect(page.getByRole("list", { name: "Bronnen uit je bibliotheek" })).toBeVisible({ timeout: 30000 });
  await expect(page.getByRole("button", { name: "Verstuur" })).toBeDisabled(); // empty input again
  await page.reload();
  await expect(page.getByRole("main").getByText("Welke hooks heb ik opgeslagen?")).toBeVisible();
  await expect(page.getByRole("list", { name: "Bronnen uit je bibliotheek" })).toBeVisible();
  page.once("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "Verwijder chat" }).click();
  await expect(page).toHaveURL(/\/chat$/);
});

test("lege bericht kan niet verstuurd worden", async ({ page }) => {
  await skipIntro(page);
  await page.goto("/chat");
  await expect(page.getByRole("button", { name: "Verstuur" })).toBeDisabled();
});

test("geheugen: toevoegen, aanpassen, verwijderen", async ({ page }) => {
  await skipIntro(page);
  await page.goto("/chat/memory");
  await page.getByLabel("Nieuw feit voor Joy").fill("Ik maak content voor e2e-testers");
  await page.getByRole("button", { name: "Onthoud" }).click();
  const item = page.getByRole("listitem").filter({ hasText: "e2e-testers" });
  await expect(item).toBeVisible();
  await item.getByRole("button", { name: /^Pas aan/ }).click();
  await page.getByLabel("Feit aanpassen").fill("Ik maak content voor e2e-testers (aangepast)");
  await page.getByRole("button", { name: "Opslaan" }).click();
  await expect(page.getByText("(aangepast)")).toBeVisible();
  await page.getByRole("button", { name: /^Verwijder: Ik maak content/ }).click();
  await expect(page.getByText("e2e-testers")).toHaveCount(0);
});

test("routine en eigen AI: aanmaken en verwijderen", async ({ page }) => {
  await skipIntro(page);
  await page.goto("/chat/routines");
  await page.getByRole("button", { name: "Nieuwe routine" }).click();
  await page.getByLabel("Naam").fill("E2E-routine");
  await page.getByLabel("Wat moet Joy doen?").fill("Geef me drie ideeën voor deze week.");
  await page.getByRole("button", { name: "Opslaan" }).click();
  await expect(page.getByText("E2E-routine")).toBeVisible();
  await page.getByRole("button", { name: "Nu uitvoeren" }).click();
  await expect(page).toHaveURL(/\/chat\/[0-9a-f-]{36}$/);
  await expect(page.getByRole("main").getByText(/AI-model|bibliotheek/).first()).toBeVisible();
  page.once("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "Verwijder chat" }).click();
  await page.goto("/chat/routines");
  await expect(page.getByText("Laatst gedraaid")).toBeVisible();
  await page.getByRole("switch", { name: /E2E-routine pauzeren/ }).click();
  await expect(page.getByRole("switch", { name: /E2E-routine inschakelen/ })).toBeVisible();
  page.once("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "Verwijder E2E-routine" }).click();
  await expect(page.getByText("E2E-routine")).toHaveCount(0);

  await page.goto("/chat/custom");
  await page.getByRole("button", { name: "Nieuwe AI" }).click();
  await page.getByLabel("Naam").fill("E2E-coach");
  await page.getByLabel("Instructie").fill("Je bent een coach die altijd drie varianten geeft.");
  await page.getByRole("button", { name: "Opslaan" }).click();
  await expect(page.getByText("E2E-coach").first()).toBeVisible();
  page.once("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "Verwijder E2E-coach" }).click();
  await expect(page.getByText("E2E-coach")).toHaveCount(0);
});

test("validatie toont foutmelding bij te korte routine", async ({ page }) => {
  await skipIntro(page);
  await page.goto("/chat/routines");
  await page.getByRole("button", { name: "Nieuwe routine" }).click();
  await page.getByRole("button", { name: "Opslaan" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "naam" })).toBeVisible();
});
