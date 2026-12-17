import "dotenv/config";
import { test, expect } from "@playwright/test";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
const EMAIL = process.env.ADMIN_TEST_EMAIL ?? "contacto@depaolapropiedades.com";
const PASSWORD = process.env.ADMIN_TEST_PASSWORD ?? "";
const URL_POST = "https://www.instagram.com/reel/E2Eplaywright/";

test.afterAll(async () => {
  await prisma.instagramPost.deleteMany({ where: { url: URL_POST } });
  await prisma.$disconnect();
});

test("Instagram: lo que se carga en el panel aparece en el inicio y se puede quitar", async ({ page }) => {
  await prisma.instagramPost.deleteMany({ where: { url: URL_POST } });
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill(EMAIL);
  await page.getByLabel("Contraseña").fill(PASSWORD);
  await page.getByRole("button", { name: "Ingresar" }).click();
  await expect(page).toHaveURL(/\/admin$/);

  await page.goto("/admin/instagram");
  await page.getByRole("textbox", { name: "Enlace de la publicación" }).fill(`${URL_POST}?igsh=abc`);
  await page.locator('input[type="file"]').setInputFiles("app/opengraph-image.jpg");
  await expect(page.getByRole("img", { name: "Foto 1" })).toHaveAttribute("src", /\/media\//);
  await page.getByRole("button", { name: "Mostrar en la web" }).click();
  await expect(page.getByRole("img", { name: "Publicación 1" })).toBeVisible();

  await page.goto("/");
  await expect(page.locator(`a[href="${URL_POST}"]`)).toBeAttached();

  await page.goto("/admin/instagram");
  await page.getByRole("button", { name: "Quitar", exact: true }).first().click();
  await page.getByRole("button", { name: "Sí, quitar" }).click();
  await expect(page.getByRole("img", { name: "Publicación 1" })).toHaveCount(0);
});
