import "dotenv/config";
import { defineConfig, devices } from "@playwright/test";

// Los tests crean y borran filas: nunca contra la base de producción.
const host = new URL(process.env.DATABASE_URL ?? "postgresql://sin-configurar").hostname;
if (!["localhost", "127.0.0.1"].includes(host) && !process.env.ALLOW_REMOTE_TEST_DB) {
  throw new Error(`Los tests necesitan una base local (DATABASE_URL apunta a "${host}").`);
}

// PW_BASE_URL apunta las pruebas a un servidor ya levantado (por ejemplo, el
// simulador de Cloudflare: npm run cf:preview).
const baseURL = process.env.PW_BASE_URL ?? "http://localhost:3000";

export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: "list",
  use: {
    baseURL,
    trace: "on-first-retry",
  },
  // PW_CHANNEL=msedge usa el Edge instalado, sin descargar el navegador de Playwright.
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"], channel: process.env.PW_CHANNEL } }],
  webServer: process.env.PW_BASE_URL ? undefined : {
    command: "npm run build && npm run start",
    url: "http://localhost:3000",
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
