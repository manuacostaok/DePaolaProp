import { test, expect } from "@playwright/test";
import { matchReasons, type MatchLead, type MatchProperty } from "../lib/matching";

const property: MatchProperty = { id: "p1", operationType: "VENTA", propertyType: "CASA", neighborhoodId: "florida", rooms: 3, price: 100_000, currency: "USD" };
const lead = (over: Partial<MatchLead> = {}): MatchLead => ({ neighborhoodId: "florida", filtersJson: {}, property: null, ...over });

test("cruce: coincide por zona, tipo y presupuesto", () => {
  expect(matchReasons(lead({ filtersJson: { propertyType: "CASA", budgetMax: "120000", rooms: "3" } }), property)).toEqual([
    "Misma zona",
    "Mismo tipo",
    "Entra en su presupuesto",
    "Pide 3+ ambientes",
  ]);
  expect(matchReasons(lead({ filtersJson: { budgetMax: 95_000 } }), property)).toContain("Apenas arriba de su presupuesto");
});

test("cruce: descarta lo que no le sirve", () => {
  expect(matchReasons(lead({ neighborhoodId: "olivos" }), property)).toBeNull();
  expect(matchReasons(lead({ filtersJson: { propertyType: "PH" } }), property)).toBeNull();
  expect(matchReasons(lead({ filtersJson: { budgetMax: 70_000 } }), property)).toBeNull();
  expect(matchReasons(lead({ filtersJson: { rooms: "4" } }), property)).toBeNull();
  // Sin ningún dato concreto no se sugiere a nadie.
  expect(matchReasons(lead({ neighborhoodId: null }), property)).toBeNull();
});

test("cruce: un precio en pesos no se compara contra un presupuesto en dólares", () => {
  expect(matchReasons(lead({ filtersJson: { budgetMax: 500 } }), { ...property, currency: "ARS", price: 900_000 })).toEqual(["Misma zona"]);
});

test("una consulta cargada a mano aparece en la propiedad que le sirve", async ({ page }) => {
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill(process.env.ADMIN_TEST_EMAIL ?? "contacto@depaolapropiedades.com");
  await page.getByLabel("Contraseña").fill(process.env.ADMIN_TEST_PASSWORD!);
  await page.getByRole("button", { name: "Ingresar" }).click();
  await expect(page).toHaveURL(/\/admin$/);

  const name = `Cruce Prueba ${Date.now()}`;
  await page.goto("/admin/leads/nueva");
  await page.getByLabel("Nombre").fill(name);
  await page.getByLabel("WhatsApp o teléfono").fill("+5491100000099");
  await page.getByLabel("Zona").selectOption({ label: "Florida" });
  await page.getByLabel("Tipo de propiedad").selectOption("CASA");
  await page.getByRole("button", { name: "Guardar consulta" }).click();
  await expect(page.getByRole("heading", { name })).toBeVisible();

  await page.goto("/admin/properties/new");
  await page.getByLabel("Título").fill("Casa para probar el cruce");
  await page.getByLabel("Descripción").fill("Creada por un test automatizado.");
  await page.getByLabel("Tipo", { exact: true }).selectOption("CASA");
  await page.getByLabel("Zona").selectOption({ label: "Florida" });
  await page.getByLabel("Agente a cargo").selectOption({ index: 1 });
  await page.getByRole("button", { name: "Publicar propiedad" }).click();

  const panel = page.locator("details").filter({ hasText: "algo así" });
  await expect(panel.getByRole("link", { name: new RegExp(name) })).toBeVisible();
  const wa = panel.getByRole("listitem").filter({ hasText: name }).getByRole("link", { name: "Avisar por WhatsApp" });
  await expect(wa).toHaveAttribute("href", /wa\.me\/5491100000099\?text=.*propiedades/);

  await page.getByRole("button", { name: "Eliminar propiedad" }).click();
  await page.getByRole("button", { name: "Sí, eliminar" }).click();
  await expect(page).toHaveURL(/\/admin\/properties$/);
});
