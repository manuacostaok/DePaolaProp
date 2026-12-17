import { test, expect } from "@playwright/test";

// Credenciales de la cuenta admin sembrada en prisma/seed.ts en la base local.
// ADMIN_TEST_PASSWORD es obligatoria: no hay contraseñas en el código.
const ADMIN_EMAIL = process.env.ADMIN_TEST_EMAIL ?? "contacto@depaolapropiedades.com";
const ADMIN_PASSWORD = process.env.ADMIN_TEST_PASSWORD;
if (!ADMIN_PASSWORD) {
  throw new Error("Falta ADMIN_TEST_PASSWORD en el entorno para correr tests/admin.spec.ts.");
}

test("Rutas /admin sin sesión redirigen a login", async ({ page }) => {
  await page.goto("/admin/leads");
  await expect(page).toHaveURL(/\/admin\/login/);
});

test("Login correcto entra a la pantalla Hoy", async ({ page }) => {
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill(ADMIN_EMAIL);
  await page.getByLabel("Contraseña").fill(ADMIN_PASSWORD);
  await page.getByRole("button", { name: "Ingresar" }).click();

  await expect(page).toHaveURL(/\/admin$/);
  await expect(page.getByRole("heading", { name: /Hola|Buen/ })).toBeVisible();
});

test("Login incorrecto muestra error y no entra", async ({ page }) => {
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill(ADMIN_EMAIL);
  await page.getByLabel("Contraseña").fill("contraseña-incorrecta");
  await page.getByRole("button", { name: "Ingresar" }).click();

  await expect(page.getByText("Email o contraseña incorrectos.")).toBeVisible();
  await expect(page).toHaveURL(/\/admin\/login/);
});

test("Administrador puede crear y eliminar una propiedad de prueba", async ({ page }) => {
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill(ADMIN_EMAIL);
  await page.getByLabel("Contraseña").fill(ADMIN_PASSWORD);
  await page.getByRole("button", { name: "Ingresar" }).click();
  await expect(page).toHaveURL(/\/admin$/);

  await page.goto("/admin/properties/new");
  // La foto se comprime en el navegador, se sube y se muestra como portada.
  await page.locator('input[type="file"]').setInputFiles("app/opengraph-image.jpg");
  await expect(page.getByAltText("Foto 1")).toHaveAttribute("src", /^\/media\//);
  await page.getByLabel("Título").fill("Propiedad E2E Playwright");
  await page.getByLabel("Descripción").fill("Creada por un test automatizado.");
  await page.getByLabel("Zona").selectOption({ index: 1 });
  await page.getByLabel("Agente a cargo").selectOption({ index: 1 });
  await page.getByRole("button", { name: "Publicar propiedad" }).click();

  await expect(page).toHaveURL(/\/admin\/properties\//);
  await expect(page.getByRole("heading", { name: "Editar propiedad" })).toBeVisible();

  const photo = await page.locator('img[src^="/media/"]').first().getAttribute("src");
  const media = await page.request.get(photo!);
  expect(media.status()).toBe(200);
  expect(media.headers()["content-type"]).toBe("image/jpeg");

  await page.getByRole("button", { name: "Eliminar propiedad" }).click();
  await page.getByRole("button", { name: "Sí, eliminar" }).click();
  await expect(page).toHaveURL(/\/admin\/properties$/);
});
