import { chromium, type FullConfig } from "@playwright/test";

/** Log in once as the e2e user and reuse the session in every test. */
export default async function globalSetup(config: FullConfig) {
  process.loadEnvFile(".env.local");
  const email = process.env.E2E_EMAIL, password = process.env.E2E_PASSWORD;
  if (!email || !password) throw new Error("Zet E2E_EMAIL en E2E_PASSWORD in .env.local en draai `npm run user:create -- <email> <wachtwoord>` + `npm run db:seed`.");
  const baseURL = config.projects[0].use.baseURL!;
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto(`${baseURL}/login`);
  await page.getByLabel("E-mailadres").fill(email);
  await page.getByLabel("Wachtwoord").fill(password);
  await page.getByRole("button", { name: "Log in" }).click();
  await page.waitForURL(/\/home/, { timeout: 30000 });
  await page.context().storageState({ path: "tests/.auth/user.json" });
  await browser.close();
}
