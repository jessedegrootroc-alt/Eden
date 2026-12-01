import { test, expect } from "@playwright/test";
import postgres from "postgres";

process.loadEnvFile(".env.local");
async function setPlan(plan: "free" | "pro") {
  const sql = postgres(process.env.DATABASE_URL!, { max: 1 });
  await sql`update workspace set plan = ${plan} where id in (select m.workspace_id from member m join auth.users u on u.id = m.user_id where lower(u.email) = ${process.env.E2E_EMAIL!.toLowerCase()})`;
  await sql.end();
}

test.describe("gratis plan", () => {
  test.beforeAll(() => setPlan("free"));
  test("publiceren toont upsell en geen composer", async ({ page }) => {
    await page.goto("/publish");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("publiceer overal");
    await expect(page.getByRole("link", { name: "Bekijk Pro" })).toBeVisible();
    await expect(page.getByRole("form", { name: "Nieuwe post" })).toHaveCount(0);
  });
});

test.describe("pro plan", () => {
  test.describe.configure({ mode: "serial" });
  test.beforeAll(() => setPlan("pro"));
  test.afterAll(() => setPlan("free"));

  test("seed-posts staan in lijst en kalender", async ({ page }) => {
    await page.goto("/publish");
    await expect(page.getByRole("region", { name: "Gepland" })).toContainText("Mijn eerste 1.000 volgers");
    await expect(page.getByRole("region", { name: "Concepten" })).toContainText("nieuwsbrief");
    await expect(page.getByRole("region", { name: "Gepost" })).toContainText("Plan je week op zondag");
    await page.getByRole("tab", { name: "Kalender" }).click();
    await expect(page.getByRole("region", { name: "Kalender" })).toBeVisible();
    await expect(page.getByRole("region", { name: "Kalender" }).getByRole("button", { name: /Mijn eerste 1.000/ }).or(page.getByRole("region", { name: "Kalender" }).getByTitle(/Mijn eerste 1.000/)).first()).toBeVisible();
  });

  test("validatie: geen platform, te lang voor X", async ({ page }) => {
    await page.goto("/publish");
    const form = page.getByRole("form", { name: "Nieuwe post" });
    await form.getByLabel("Tekst van je post").fill("Alleen tekst");
    await form.getByRole("button", { name: "Plan in" }).click();
    await expect(form.getByRole("alert")).toContainText("platform");
    await form.getByRole("button", { name: /^X$|X$/ }).first().click();
    await form.getByLabel("Tekst van je post").fill("a".repeat(285));
    await expect(form.getByRole("status").first()).toContainText("te veel");
    await form.getByRole("button", { name: "Plan in" }).click();
    await expect(form.getByRole("alert")).toContainText("te lang voor X");
  });

  test("openen op platform geeft een vooringevulde link", async ({ page }) => {
    await page.goto("/publish");
    const row = page.getByRole("region", { name: "Gepland" }).getByRole("listitem").filter({ hasText: "Mijn eerste 1.000" });
    const href = await row.getByRole("link", { name: "Open X" }).getAttribute("href");
    expect(href).toContain("twitter.com/intent/tweet?text=Mijn%20eerste%201.000");
  });

  test("post inplannen, bewerken en verwijderen", async ({ page }) => {
    await page.goto("/publish");
    const form = page.getByRole("form", { name: "Nieuwe post" });
    await form.getByLabel("Tekst van je post").fill("E2E-post voor planning");
    await form.getByRole("button", { name: /LinkedIn/ }).click();
    await form.getByRole("button", { name: "Plan in" }).click();
    const planned = page.getByRole("region", { name: "Gepland" });
    await expect(planned).toContainText("E2E-post voor planning");

    const row = planned.getByRole("listitem").filter({ hasText: "E2E-post voor planning" });
    await row.getByRole("button", { name: "Bewerk post" }).click();
    await form.getByLabel("Tekst van je post").fill("E2E-post aangepast");
    await form.getByRole("button", { name: "Bewaar en plan in" }).click();
    await expect(planned).toContainText("E2E-post aangepast");

    page.once("dialog", (d) => d.accept());
    await planned.getByRole("listitem").filter({ hasText: "E2E-post aangepast" }).getByRole("button", { name: "Verwijder post" }).click();
    await expect(page.getByText("E2E-post aangepast")).toHaveCount(0);
  });

  test("markeer als gepost verplaatst een concept naar Gepost", async ({ page }) => {
    await page.goto("/publish");
    const form = page.getByRole("form", { name: "Nieuwe post" });
    await form.getByLabel("Tekst van je post").fill("E2E-concept dat live gaat");
    await form.getByRole("button", { name: /Threads/ }).click();
    await form.getByRole("button", { name: "Bewaar als concept" }).click();
    const drafts = page.getByRole("region", { name: "Concepten" });
    await drafts.getByRole("listitem").filter({ hasText: "E2E-concept" }).getByRole("button", { name: "Markeer als gepost" }).click();
    const pub = page.getByRole("region", { name: "Gepost" });
    await expect(pub).toContainText("E2E-concept dat live gaat");
    page.once("dialog", (d) => d.accept());
    await pub.getByRole("listitem").filter({ hasText: "E2E-concept" }).getByRole("button", { name: "Verwijder post" }).click();
    await expect(page.getByText("E2E-concept dat live gaat")).toHaveCount(0);
  });
});
