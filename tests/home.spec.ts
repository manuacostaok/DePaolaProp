import { test, expect } from "@playwright/test";

test("Home carga con hero y propiedades", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { name: "Encontrá tu próxima casa en Zona Norte." })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Recién publicadas" })).toBeVisible();

  // El buscador del hero es funcional: navega a /propiedades con los
  // filtros reales aplicados (Dirección 8 — reemplaza al botón "Ver
  // propiedades" decorativo por el buscador de verdad).
  const heroSearch = page.locator('form[action="/propiedades"]');
  await heroSearch.getByText("Alquilar", { exact: true }).click();
  await heroSearch.getByLabel("Zona").selectOption("martinez");
  await heroSearch.getByRole("button", { name: "Buscar propiedades" }).click();

  await expect(page).toHaveURL(/\/propiedades\?operacion=alquiler&zona=martinez/);
});

test("Home: el video del hero se pausa fuera de pantalla y se reanuda al volver (regresión)", async ({ page }) => {
  // Autoplay + loop indefinido de fondo gasta batería/datos de más una vez
  // que el usuario ya scrolleó lejos del hero (hallazgo de ui-ux-pro-max,
  // categoría Sustainability) — el IntersectionObserver de HeroVideo lo
  // pausa fuera de pantalla y lo reanuda al volver, en vez de dejarlo
  // corriendo indefinidamente sin importar qué tan lejos se scrolleó.
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto("/");

  const video = page.locator("#home-hero video");
  await expect(video).toBeVisible();
  await expect
    .poll(() => video.evaluate((v: HTMLVideoElement) => !v.paused))
    .toBe(true);

  await page.evaluate(() => window.scrollTo(0, 3000));
  await expect
    .poll(() => video.evaluate((v: HTMLVideoElement) => v.paused))
    .toBe(true);

  await page.evaluate(() => window.scrollTo(0, 0));
  await expect
    .poll(() => video.evaluate((v: HTMLVideoElement) => !v.paused))
    .toBe(true);
});

test("Home no tiene overflow horizontal en mobile", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");

  const hasOverflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
  expect(hasOverflow).toBe(false);
});

test("Home en mobile: el botón de menú está visible y funciona sin scrollear (regresión)", async ({ page }) => {
  // Bug real: el wrapper del botón de menú mobile heredaba opacity-0/inert
  // del mismo mecanismo que oculta los links de escritorio mientras el
  // header está "transparente" sobre el hero — pero a diferencia de esos
  // links, no tenía ningún respaldo visible en mobile (la barra flotante
  // del pie del hero es hidden md:block). El usuario quedaba sin forma de
  // navegar hasta scrollear más allá del hero completo.
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");

  const menuButton = page.getByRole("button", { name: "Abrir menú" });
  await expect(menuButton).toBeVisible();
  await expect(menuButton).not.toHaveAttribute("aria-hidden", "true");

  await menuButton.click();
  await expect(page.getByRole("link", { name: "Campus Norte" })).toBeVisible();
});

test("Home en mobile: el header no parpadea al oscilar el scroll cerca del punto de transición (regresión)", async ({ page }) => {
  // Bug real reportado por el usuario: en mobile, el scroll táctil oscila
  // unos pocos píxeles justo en el punto donde el header pasa de
  // transparente a sólido (momentum, rebote elástico de iOS) — sin
  // histéresis, cada oscilación cruza el umbral exacto y reinicia a mitad
  // de camino las 4 transiciones CSS (fondo, tinte, nav, logo), viéndose
  // como un parpadeo constante.
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");

  // Encuentra el scrollY real donde el borde del hero cruza HEADER_HEIGHT.
  const threshold = await page.evaluate(() => {
    const heroEl = document.getElementById("home-hero")!;
    let lo = 0;
    let hi = document.documentElement.scrollHeight;
    while (hi - lo > 1) {
      const mid = Math.floor((lo + hi) / 2);
      window.scrollTo(0, mid);
      if (heroEl.getBoundingClientRect().bottom > 76) lo = mid;
      else hi = mid;
    }
    return hi;
  });

  // Oscila +/- unos pocos píxeles alrededor del umbral real y cuenta
  // cuántas veces cambia el estado sólido/transparente del header.
  const transitions = await page.evaluate(async (base) => {
    const header = document.querySelector("header")!;
    let prevSolid = header.className.includes("bg-bg");
    let count = 0;
    const offsets = [0, -3, 2, -5, 4, -2, 6, -8, 3, 0, -4, 5, -6, 2];
    for (const off of offsets) {
      window.scrollTo(0, base + off);
      // 80ms en vez de 2 rAF: un scrollTo programático dispara el evento
      // 'scroll' nativo de forma asíncrona (no en el mismo frame), y el
      // handler del header lo procesa vía rAF propio — 2 frames (~33ms)
      // no le daban margen a ese round-trip bajo carga, generando
      // "transiciones" fantasma por leer el estado a mitad de camino
      // (confirmado repitiendo este test 10+ veces con cada margen).
      await new Promise((r) => setTimeout(r, 80));
      const solid = header.className.includes("bg-bg");
      if (solid !== prevSolid) count++;
      prevSolid = solid;
    }
    return count;
  }, threshold);

  // Sin histéresis esto cambiaría de estado muchas veces (una por cada
  // cruce del umbral exacto); con histéresis, a lo sumo una vez.
  expect(transitions).toBeLessThanOrEqual(1);
});

test("Home: la consulta guiada arma el mensaje y el link de WhatsApp con lo elegido", async ({ page }) => {
  await page.goto("/");

  await page.getByRole("button", { name: "Vender o tasar" }).scrollIntoViewIfNeeded();
  await page.getByRole("button", { name: "Vender o tasar" }).click();
  await page.getByRole("button", { name: "Villa Martelli" }).click();
  await page.getByRole("button", { name: "Casa", exact: true }).click();
  await page.getByLabel(/cómo te llamás/i).fill("Lucía");

  await expect(page.getByText("Hola, soy Lucía. Quiero vender o tasar en Villa Martelli (casa). ¿Podemos hablar?")).toBeVisible();

  const popupPromise = page.waitForEvent("popup");
  await page.getByRole("button", { name: "Abrir WhatsApp" }).click();
  const popup = await popupPromise;
  const url = popup.url();
  expect(url).toMatch(/(wa\.me\/|phone=)5491128755265/);
  expect(decodeURIComponent(url).replace(/\+/g, " ")).toContain("Quiero vender o tasar en Villa Martelli (casa)");
});

test("Home: la sección anclada tiene su ilustración y el footer acredita a Aura Soft Solutions", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("img", { name: /casa de Zona Norte que pasa de en venta a vendida/i })).toBeAttached();
  await expect(page.getByRole("link", { name: "Aura Soft Solutions" })).toHaveAttribute("href", "https://aurasoftsolutions.com.ar");
});

test("Home: sin overflow horizontal a 390px aun a mitad de la sección anclada", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const y = await page.evaluate(() => {
    const el = document.querySelector('svg[aria-label^="Ilustración de una casa"]');
    return el ? el.getBoundingClientRect().top + window.scrollY - 200 : 0;
  });
  await page.evaluate((top) => window.scrollTo(0, top + 900), y);
  await page.waitForTimeout(300);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
  expect(overflow).toBe(false);
});

for (const width of [320, 768, 1024, 1280]) {
  test(`Header: el logo queda centrado y nada se superpone a ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/nosotros");
    const result = await page.evaluate(() => {
      const boxes = [...document.querySelectorAll("header a, header button")]
        .map((el) => ({ logo: !!el.querySelector('[role="img"]'), r: el.getBoundingClientRect() }))
        .filter(({ r }) => r.width > 0 && r.height > 0 && r.top < 100);
      let overlaps = 0;
      for (let i = 0; i < boxes.length; i++)
        for (let j = i + 1; j < boxes.length; j++) {
          const a = boxes[i].r;
          const b = boxes[j].r;
          if (Math.min(a.right, b.right) > Math.max(a.left, b.left) && Math.min(a.bottom, b.bottom) > Math.max(a.top, b.top)) overlaps++;
        }
      const logo = boxes.find((x) => x.logo)!.r;
      return { overlaps, offset: Math.abs((logo.left + logo.right) / 2 - document.documentElement.clientWidth / 2) };
    });
    expect(result.overlaps).toBe(0);
    expect(result.offset).toBeLessThan(2);
  });
}
