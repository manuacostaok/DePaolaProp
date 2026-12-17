import "dotenv/config";
import { test, expect, Page } from "@playwright/test";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
const EMAIL = process.env.ADMIN_TEST_EMAIL ?? "contacto@depaolapropiedades.com";
const PASSWORD = process.env.ADMIN_TEST_PASSWORD ?? "";
const SLUG = "evento-e2e-playwright";

test.describe.configure({ mode: "serial" });

test.beforeAll(async () => {
  await prisma.event.deleteMany({ where: { slug: SLUG } });
});
test.afterAll(async () => {
  await prisma.event.deleteMany({ where: { slug: SLUG } });
  await prisma.$disconnect();
});

async function login(page: Page) {
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill(EMAIL);
  await page.getByLabel("Contraseña").fill(PASSWORD);
  await page.getByRole("button", { name: "Ingresar" }).click();
  await expect(page).toHaveURL(/\/admin$/);
}

test("El panel crea un evento publicado", async ({ page }) => {
  await login(page);
  await page.goto("/admin/eventos/nuevo");
  await page.getByLabel("Título").fill("Evento E2E Playwright");
  await page.getByLabel("Empieza").fill("2027-03-10T18:00");
  await page.getByLabel(/Cupo/).fill("2");
  await page.getByLabel(/Publicado/).check();
  await page.getByRole("button", { name: "Crear evento" }).click();
  await expect(page).toHaveURL(/\/admin\/eventos\/c/);
  await expect(page.getByRole("heading", { level: 1, name: "Evento E2E Playwright" })).toBeVisible();
});

test("Una persona se anota, no se duplica y el cupo se respeta", async ({ page }) => {
  await page.goto(`/eventos/${SLUG}`);
  await page.getByLabel("Nombre y apellido").fill("Test Playwright");
  await page.getByRole("textbox", { name: "WhatsApp" }).fill("1100000000");
  await page.getByRole("button", { name: "Uno más" }).click();
  await page.getByRole("button", { name: "Anotarme" }).click();
  await expect(page.getByText("¡Listo, te anotamos!")).toBeVisible();

  const event = await prisma.event.findUniqueOrThrow({ where: { slug: SLUG }, include: { registrations: true } });
  expect(event.registrations).toHaveLength(1);
  expect(event.registrations[0].companions).toBe(1);

  // La confirmación se mantiene aunque haya sido el último lugar.
  await expect(page.getByRole("heading", { name: "Cupo completo" })).toHaveCount(0);

  // Con el cupo completo ya no se ofrece el formulario.
  await page.reload();
  await expect(page.getByRole("heading", { name: "Cupo completo" })).toBeVisible();
});

test("El panel muestra al anotado, marca su llegada y exporta", async ({ page }) => {
  await login(page);
  const event = await prisma.event.findUniqueOrThrow({ where: { slug: SLUG } });
  await page.goto(`/admin/eventos/${event.id}`);
  await page.getByRole("button", { name: "Marcar que llegó Test Playwright" }).click();
  await expect.poll(async () => (await prisma.eventRegistration.findFirst({ where: { eventId: event.id } }))?.attended).toBe(true);

  const csv = await page.request.get(`/admin/eventos/${event.id}/excel`);
  expect(csv.status()).toBe(200);
  expect(await csv.text()).toContain("Test Playwright");
});

test("Sin sesión no se descargan listas ni se suben fotos", async ({ request }) => {
  const list = await request.get("/admin/suscriptores/excel", { maxRedirects: 0 });
  expect([307, 401]).toContain(list.status());
  const upload = await request.post("/admin/subir", { maxRedirects: 0, data: "x" });
  expect([307, 401]).toContain(upload.status());
});

test("/links y /ayuda cargan sin el encabezado público", async ({ page }) => {
  await page.goto("/links");
  await expect(page.getByRole("link", { name: "Escribinos por WhatsApp" })).toBeVisible();
  await expect(page.locator("header nav")).toHaveCount(0);
  await page.goto("/ayuda");
  await expect(page.getByRole("heading", { level: 1, name: "Guía del panel" })).toBeVisible();
});
