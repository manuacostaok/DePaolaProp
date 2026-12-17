import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getUpcomingEvents } from "@/lib/events";
import { DateBlock } from "@/components/ui/date-block";
import { sortNeighborhoodsByPriority } from "@/lib/neighborhood-order";
import { buttonVariants } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { PropertyCard } from "@/components/ui/property-card";
import { FeaturedProperty } from "@/components/ui/featured-property";
import { ZoneCard } from "@/components/ui/zone-card";
import { AgentCard } from "@/components/ui/agent-card";
import { ArticleCard } from "@/components/ui/article-card";
import { Reveal } from "@/components/ui/reveal";
import { HeroIntro } from "@/components/ui/hero-intro";
import { HeroVideo } from "@/components/ui/hero-video";
import { InstagramGrid } from "@/components/ui/instagram-grid";
import { ChapterHeading } from "@/components/ui/chapter-heading";
import { ScrollProgress } from "@/components/ui/scroll-progress";
import { HeroScrollFx } from "@/components/ui/hero-scroll-fx";
import { CountUp } from "@/components/ui/count-up";
import { Magnetic } from "@/components/ui/magnetic";
import { ClipReveal } from "@/components/ui/clip-reveal";
import { StickyHouse } from "@/components/ui/sticky-house";
import { WhatsAppBrief } from "@/components/ui/whatsapp-brief";
import { PropertyTypeTiles } from "@/components/ui/property-type-tiles";
import { TextLink } from "@/components/ui/text-link";
import { neighborhoodImage } from "@/lib/neighborhood-images";
import { SITE } from "@/lib/nav";
import { whatsappLink } from "@/lib/phone";

const HERO_POSTER =
  "https://static.wixstatic.com/media/c9cb98_b4fa934656eb46c799f51dfb47964edb~mv2_d_3238_1347_s_2.png/v1/fill/w_2400,h_998,al_c,q_90,usm_0.66_1.00_0.01,enc_avif,quality_auto/c9cb98_b4fa934656eb46c799f51dfb47964edb~mv2_d_3238_1347_s_2.png";

// ISR: evita pegarle a Postgres en cada visita a la página más
// concurrida del sitio (Fase 16 — LCP crítico en Home).
export const revalidate = 60;

async function getFeaturedProperties() {
  return prisma.property.findMany({
    where: { status: "ACTIVA" },
    orderBy: [{ isSample: "asc" }, { publishedAt: "desc" }],
    // 5 = 1 destacada + 4 secundarias, para llenar exacto una fila de
    // lg:grid-cols-4 sin dejar huecos (con 6 sobraba 1 en la segunda fila).
    take: 5,
    include: {
      location: { include: { neighborhood: true } },
      images: { orderBy: { order: "asc" }, take: 1 },
      agent: { select: { name: true, slug: true, photoUrl: true, isPlaceholderPhoto: true } },
    },
  });
}

async function getNeighborhoods() {
  const neighborhoods = await prisma.neighborhood.findMany({ orderBy: { name: "asc" } });
  return sortNeighborhoodsByPriority(neighborhoods);
}

async function getNeighborhoodPropertyCounts() {
  const counts = await prisma.propertyLocation.groupBy({
    by: ["neighborhoodId"],
    where: { property: { status: "ACTIVA" } },
    _count: { _all: true },
  });
  return new Map(counts.map((c) => [c.neighborhoodId, c._count._all]));
}

async function getTypeCounts() {
  const rows = await prisma.property.groupBy({
    by: ["propertyType", "operationType"],
    where: { status: "ACTIVA" },
    _count: { _all: true },
  });
  const sum = (pred: (r: (typeof rows)[number]) => boolean) => rows.filter(pred).reduce((n, r) => n + r._count._all, 0);
  return {
    casas: sum((r) => r.propertyType === "CASA"),
    deptos: sum((r) => r.propertyType === "DEPARTAMENTO"),
    ph: sum((r) => r.propertyType === "PH"),
    alquileres: sum((r) => r.operationType === "ALQUILER"),
  };
}

async function getFeaturedAgents() {
  return prisma.agent.findMany({ where: { isActive: true, isSample: false }, orderBy: { createdAt: "asc" }, take: 3 });
}

async function getLatestArticles() {
  return prisma.article.findMany({
    where: { publishedAt: { not: null } },
    orderBy: { publishedAt: "desc" },
    take: 3,
    include: { category: true },
  });
}

export default async function Home() {
  const [nextEvent] = await getUpcomingEvents(1);
  const [properties, neighborhoods, neighborhoodCounts, agents, articles, typeCounts] = await Promise.all([
    getFeaturedProperties(),
    getNeighborhoods(),
    getNeighborhoodPropertyCounts(),
    getFeaturedAgents(),
    getLatestArticles(),
    getTypeCounts(),
  ]);

  const [featuredProperty, ...secondaryProperties] = properties;

  return (
    <main>
      <ScrollProgress />
      {/* min-h-svh (no dvh): el header (Header.tsx) sigue el borde inferior real
          de este hero durante el scroll — con dvh, la altura del viewport (y por
          lo tanto la del hero) se recalcula sola en mobile cuando la barra de
          direcciones se oculta/aparece al scrollear, haciendo que esa barra
          "salte" en medio de la transición. svh usa el viewport chico (con la
          barra siempre visible), que no cambia durante el scroll. */}
      <section id="home-hero" className="relative flex min-h-svh items-end overflow-hidden bg-brand">
        <HeroScrollFx />
        {/* El video hace un zoom lento a medida que se sale del hero (--hp la
            publica HeroScrollFx). Solo transform: sin reflow por frame. */}
        <div className="absolute inset-0 will-change-transform" style={{ transform: "scale(calc(1 + var(--hp, 0) * 0.14))" }}>
          <HeroVideo posterUrl={HERO_POSTER} className="absolute inset-0 size-full object-cover" />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-brand from-10% via-brand/55 via-45% to-brand/10" />
        {/* Composición asimétrica: el titular lidera a la izquierda con
            aire negativo real; la cifra "20" de la derecha (desktop only)
            es el único lugar del Hero donde aparece ese dato — el
            contenido principal no lo repite, ver DESIGN.md Etapa 2. */}
        <div
          className="relative mx-auto grid w-full max-w-[1240px] gap-x-10 gap-y-12 px-6 pt-16 pb-16 will-change-transform sm:px-8 md:pb-32 lg:grid-cols-[1fr_auto] lg:items-end"
          style={{ transform: "translateY(calc(var(--hp, 0) * -70px))", opacity: "calc(1 - var(--hp, 0) * 1.1)" }}
        >
          <HeroIntro className="max-w-3xl">
            <span className="mb-5 block text-[12.5px] font-medium uppercase tracking-[0.14em] text-brand-tint">
              Zona Norte · Buenos Aires
            </span>
            <h1 className="mb-7 text-balance text-[clamp(36px,6vw,72px)] leading-[1.05] text-white">
              Encontrá tu próxima casa en Zona Norte.
            </h1>
            <p className="mb-9 max-w-lg text-lg text-white/85">
              Liderazgo en Zona Norte — comprá, alquilá o vendé con una mirada que va más allá del metro cuadrado.
            </p>
            {/* El buscador real reemplaza al botón "Ver propiedades": es la
                misma acción (ir a /propiedades) pero ya con los filtros
                elegidos, en vez de un CTA decorativo aparte. Reusa el
                buscador real (operacion/zona de lib/search.ts), no un campo
                de adorno — un solo acento por pantalla (ver DESIGN.md). */}
            <form
              action="/propiedades"
              method="get"
              className="mb-5 flex w-full max-w-xl flex-col gap-3 rounded-card bg-white/95 p-3 shadow-soft backdrop-blur-sm sm:flex-row sm:items-center sm:gap-2 sm:p-2 sm:pl-3"
            >
              <div className="flex rounded-control bg-bg-alt p-1">
                <input type="radio" name="operacion" id="hero-op-venta" value="venta" defaultChecked className="peer/venta sr-only" />
                <label
                  htmlFor="hero-op-venta"
                  className="flex-1 cursor-pointer rounded-[3px] px-4 py-2.5 text-center text-sm font-semibold text-ink-soft transition-colors peer-checked/venta:bg-brand peer-checked/venta:text-white sm:flex-none"
                >
                  Comprar
                </label>
                <input type="radio" name="operacion" id="hero-op-alquiler" value="alquiler" className="peer/alquiler sr-only" />
                <label
                  htmlFor="hero-op-alquiler"
                  className="flex-1 cursor-pointer rounded-[3px] px-4 py-2.5 text-center text-sm font-semibold text-ink-soft transition-colors peer-checked/alquiler:bg-brand peer-checked/alquiler:text-white sm:flex-none"
                >
                  Alquilar
                </label>
              </div>
              <Select
                name="zona"
                aria-label="Zona"
                defaultValue=""
                placeholder="Elegí tu zona"
                uiSize="lg"
                className="border-0 bg-transparent focus:ring-0 sm:flex-1"
                options={neighborhoods.map((n) => ({ value: n.slug, label: n.name }))}
              />
              <button type="submit" className={buttonVariants({ className: "w-full sm:w-auto" })}>
                Buscar propiedades
              </button>
            </form>
            <p className="text-[13px] text-white/70">Más de 20 años acompañando a Zona Norte, casa por casa.</p>
          </HeroIntro>
          <div
            className="animate-fade-up hidden shrink-0 self-center border-l border-white/25 py-1 pl-8 motion-reduce:animate-none lg:block"
            style={{ animationDelay: "420ms" }}
          >
            <p className="font-display text-[56px] leading-none text-white">
              <CountUp to={20} />
            </p>
            <p className="mt-2 max-w-[9rem] text-[12.5px] uppercase leading-snug tracking-[0.1em] text-white/70">
              Años en Zona Norte
            </p>
          </div>
        </div>
      </section>

      {nextEvent && (
        <Link href={`/eventos/${nextEvent.slug}`} className="group block border-b border-line bg-bg-alt">
          <div className="mx-auto flex max-w-[1240px] items-center gap-4 px-6 py-4 sm:px-8">
            <DateBlock date={nextEvent.startsAt} className="bg-brand text-white" />
            <span className="min-w-0 flex-1">
              <span className="block text-[11px] font-medium uppercase tracking-[0.14em] text-ink-soft">
                {nextEvent.isSample ? "Ejemplo · " : ""}{nextEvent.kind === "SORTEO" ? "Sorteo" : "Próximo evento"}
              </span>
              <span className="block font-display text-lg leading-snug text-brand-dark sm:text-xl">{nextEvent.title}</span>
            </span>
            <span className="shrink-0 text-sm font-semibold text-brand underline underline-offset-4">
              {nextEvent.registrationOpen ? "Anotarme" : "Ver"}
            </span>
          </div>
        </Link>
      )}

      {/* 01 — Propiedades: una protagonista (foto grande, texto superpuesto)
          + secundarias en grilla chica — no seis cards idénticas. La pausa
          editorial que antes vivía acá como sección propia (sin numerar,
          entre el Hero y este capítulo) se retiró por pedido del usuario
          ("la segunda sección siento que está demás") — su mensaje pasó a
          ser la description de este capítulo en vez de ocupar una pantalla
          entera solo de texto. */}
      <section className="relative overflow-hidden bg-bg-alt py-20 sm:py-28">
        <div className="mx-auto max-w-[1240px] px-6 sm:px-8">
          <Reveal>
            <ChapterHeading
              index="01"
              eyebrow="Inventario actual"
              title="Recién publicadas"
              description="Elegimos cada propiedad como quien va a vivir ahí — ninguna publicación es automática, todas pasan por la misma mirada de barrio."
              revealDescription
              action={
                <Link href="/propiedades" className={buttonVariants({ variant: "outline", size: "sm" })}>
                  Ver todas
                </Link>
              }
            />
          </Reveal>

          <Reveal>
            <PropertyTypeTiles
              tiles={[
                { label: "Casas", href: "/propiedades?tipo=CASA", count: typeCounts.casas, imageSrc: "/properties/casa-florida/2.jpg", imageAlt: "Casa con jardín en Florida" },
                { label: "Departamentos", href: "/propiedades?tipo=DEPARTAMENTO", count: typeCounts.deptos, imageSrc: "/properties/depto-loft-florida/2.jpg", imageAlt: "Edificio de departamentos en Florida" },
                { label: "PH", href: "/propiedades?tipo=PH", count: typeCounts.ph, imageSrc: "/properties/ph-villa-martelli/3.jpg", imageAlt: "PH en Villa Martelli" },
                { label: "En alquiler", href: "/propiedades/alquilar", count: typeCounts.alquileres, imageSrc: "/properties/monoambiente-campus-norte/4.jpg", imageAlt: "Ambiente luminoso de un departamento en alquiler" },
              ]}
            />
          </Reveal>

          {featuredProperty && (
            <Reveal className="mb-10 block">
              <FeaturedProperty
                href={`/propiedades/${featuredProperty.slug}`}
                title={featuredProperty.title}
                neighborhoodName={featuredProperty.location.neighborhood.name}
                price={featuredProperty.price ? Number(featuredProperty.price) : null}
                currency={featuredProperty.currency}
                operationType={featuredProperty.operationType}
                imageUrl={featuredProperty.images[0]?.url ?? "/placeholder-property.svg"}
                imageAlt={featuredProperty.images[0]?.alt ?? featuredProperty.title}
                rooms={featuredProperty.rooms}
                bathrooms={featuredProperty.bathrooms}
                coveredArea={featuredProperty.coveredArea}
              />
            </Reveal>
          )}

          {/* Con el inventario real completo (take: 5 arriba) esto siempre
              llena exacto una fila de 4 — pero si el stock de ACTIVA baja
              de 4 en algún momento, se centra en fila en vez de dejar
              huecos a la derecha, mismo criterio que Agentes/Editorial. */}
          {secondaryProperties.length >= 4 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {secondaryProperties.map((property, i) => (
                <Reveal key={property.id} delayMs={i * 60}>
                  <PropertyCard
                    href={`/propiedades/${property.slug}`}
                    title={property.title}
                    neighborhoodName={property.location.neighborhood.name}
                    price={property.price ? Number(property.price) : null}
                    currency={property.currency}
                    operationType={property.operationType}
                    imageUrl={property.images[0]?.url ?? "/placeholder-property.svg"}
                    imageAlt={property.images[0]?.alt ?? property.title}
                    rooms={property.rooms}
                    bathrooms={property.bathrooms}
                    coveredArea={property.coveredArea}
                    isSample={property.isSample}
                    agent={property.agent}
                  />
                </Reveal>
              ))}
            </div>
          ) : (
            secondaryProperties.length > 0 && (
              <div className="flex flex-wrap justify-center gap-6">
                {secondaryProperties.map((property, i) => (
                  <Reveal key={property.id} delayMs={i * 60} className="w-full max-w-[280px]">
                    <PropertyCard
                      href={`/propiedades/${property.slug}`}
                      title={property.title}
                      neighborhoodName={property.location.neighborhood.name}
                      price={property.price ? Number(property.price) : null}
                      currency={property.currency}
                      operationType={property.operationType}
                      imageUrl={property.images[0]?.url ?? "/placeholder-property.svg"}
                      imageAlt={property.images[0]?.alt ?? property.title}
                      rooms={property.rooms}
                      bathrooms={property.bathrooms}
                      coveredArea={property.coveredArea}
                      isSample={property.isSample}
                      agent={property.agent}
                    />
                  </Reveal>
                ))}
              </div>
            )
          )}
        </div>
      </section>

      {/* 02 — Zonas: un banner protagonista a todo el ancho + el resto en
          una fila pareja abajo. La versión anterior mezclaba un tile de 2
          columnas con chicos de 1 en una grilla de 3 — con 4 barrios eso
          dejaba un hueco vacío en la segunda fila (2 tiles de 1 col en
          una grilla de 3). Separar el destacado de la fila pareja evita
          el hueco sin importar cuántos barrios haya. La cantidad de
          propiedades reemplaza el tagline genérico ("guía del barrio" ya
          está a un click en la página de cada zona). */}
      <section className="relative overflow-hidden py-20 sm:py-28">
        <div className="mx-auto max-w-[1240px] px-6 sm:px-8">
          <Reveal>
            <ChapterHeading
              index="02"
              eyebrow="Zona Norte"
              title="Explorá el barrio, no solo el listado"
              description="No solo mostramos lo que está en venta: te contamos cómo se vive en cada zona, para que elijas con información real."
              revealDescription
            />
          </Reveal>
          {(() => {
            const [featuredZone, ...otherZones] = neighborhoods;
            const zoneTagline = (id: string) => {
              const count = neighborhoodCounts.get(id) ?? 0;
              return count > 0 ? `${count} ${count === 1 ? "propiedad disponible" : "propiedades disponibles"}` : "Ver guía del barrio";
            };
            return (
              <>
                {featuredZone && (
                  <ClipReveal className="mb-6">
                    <ZoneCard
                      href={`/zonas/${featuredZone.slug}`}
                      name={featuredZone.name}
                      tagline={zoneTagline(featuredZone.id)}
                      imageUrl={neighborhoodImage(featuredZone.slug)}
                      imageAlt={featuredZone.name}
                      size="large"
                    />
                  </ClipReveal>
                )}
                {otherZones.length > 0 && (
                  <div className="grid gap-6 sm:grid-cols-3">
                    {otherZones.map((neighborhood, i) => (
                      <ClipReveal key={neighborhood.id} delayMs={i * 120}>
                        <ZoneCard
                          href={`/zonas/${neighborhood.slug}`}
                          name={neighborhood.name}
                          tagline={zoneTagline(neighborhood.id)}
                          imageUrl={neighborhoodImage(neighborhood.slug)}
                          imageAlt={neighborhood.name}
                        />
                      </ClipReveal>
                    ))}
                  </div>
                )}
              </>
            );
          })()}
        </div>
      </section>

      {/* 03 — Diferencial */}
      {/* overflow-clip (no hidden): hidden convierte al <section> en scroll
          container y rompe el sticky de StickyHouse. */}
      <section className="relative overflow-clip bg-brand-dark pt-20 pb-20 text-white sm:pt-28 sm:pb-28">
        <div className="mx-auto max-w-[1240px] px-6 sm:px-8">
          <Reveal>
            <ChapterHeading
              index="03"
              eyebrow="Por qué De Paola"
              title="Un solo agente, del primer contacto al cierre"
              description="Nada de pasar de mano en mano dentro del mismo estudio. Quien te atiende conoce la propiedad, el barrio y a vos — y sigue el proceso completo, de la primera visita a la escritura."
              revealDescription
              light
              className="!mb-0"
            />
          </Reveal>
        </div>
        <StickyHouse />
        <div className="mx-auto max-w-[1240px] px-6 sm:px-8">
          <Reveal>
            <div className="flex flex-wrap items-center gap-x-7 gap-y-3">
              <Magnetic>
                <Link href="/vender/tasacion" className={buttonVariants({ variant: "onDark" })}>
                  Tasá tu propiedad
                </Link>
              </Magnetic>
              <Link
                href="/nosotros"
                className="text-[14.5px] font-medium text-white underline decoration-white/40 underline-offset-4 transition-colors hover:decoration-white"
              >
                Conocé nuestra historia
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 04 — Agentes */}
      {agents.length > 0 && (
        <section className="relative overflow-hidden py-20 sm:py-28">
          <div className="mx-auto max-w-[1240px] px-6 sm:px-8">
            <Reveal>
              <ChapterHeading
                index="04"
                eyebrow="Nuestro equipo"
                title={agents.length === 1 ? "Te atiende una persona, no un call center" : "Un especialista por barrio, no un call center"}
                action={<TextLink href="/equipo">Ver todo el equipo</TextLink>}
              />
            </Reveal>
            {agents.length === 1 ? (
              <Reveal>
                <div className="grid items-center gap-8 sm:grid-cols-[minmax(0,300px)_minmax(0,1fr)] sm:gap-12">
                  <AgentCard
                    href={`/equipo/${agents[0].slug}`}
                    name={agents[0].name}
                    title={agents[0].title}
                    photoUrl={agents[0].photoUrl}
                    isPlaceholderPhoto={agents[0].isPlaceholderPhoto}
                    isSample={agents[0].isSample}
                  />
                  <div className="max-w-md">
                    {agents[0].bio && <p className="mb-6 text-[17px] leading-relaxed text-ink">{agents[0].bio}</p>}
                    <a
                      href={whatsappLink(agents[0].whatsapp || SITE.whatsapp, "Hola, quería hacer una consulta.")}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={buttonVariants({ variant: "whatsapp" })}
                    >
                      Escribirle por WhatsApp
                    </a>
                  </div>
                </div>
              </Reveal>
            ) : (
              <div className="grid gap-8 sm:grid-cols-3">
                {agents.map((agent, i) => (
                  <Reveal key={agent.id} delayMs={i * 60}>
                    <AgentCard
                      href={`/equipo/${agent.slug}`}
                      name={agent.name}
                      title={agent.title}
                      photoUrl={agent.photoUrl}
                      isPlaceholderPhoto={agent.isPlaceholderPhoto}
                      isSample={agent.isSample}
                    />
                  </Reveal>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* 05 — Editorial */}
      {articles.length > 0 && (
        <section className="relative overflow-hidden bg-bg-alt py-20 sm:py-28">
          <div className="mx-auto max-w-[1240px] px-6 sm:px-8">
            <Reveal>
              <ChapterHeading
                index="05"
                eyebrow="Editorial"
                title="Criterio de zona, no contenido genérico"
                action={<TextLink href="/insights">Ver todos los artículos</TextLink>}
              />
            </Reveal>
            {/* Mismo criterio que Agentes: con 3+ artículos la grilla pareja
                de siempre, con menos se centra en fila para no dejar
                huecos. */}
            {articles.length >= 3 ? (
              <div className="grid gap-8 sm:grid-cols-3">
                {articles.map((article, i) => (
                  <Reveal key={article.id} delayMs={i * 60}>
                    <ArticleCard
                      href={`/insights/${article.slug}`}
                      title={article.title}
                      categoryName={article.category.name}
                      imageUrl={article.coverImageUrl ?? "/placeholder-property.svg"}
                      imageAlt={article.title}
                      publishedAt={article.publishedAt?.toLocaleDateString("es-AR")}
                    />
                  </Reveal>
                ))}
              </div>
            ) : (
              <div className="flex flex-wrap justify-center gap-8">
                {articles.map((article, i) => (
                  <Reveal key={article.id} delayMs={i * 60} className="w-full max-w-[320px]">
                    <ArticleCard
                      href={`/insights/${article.slug}`}
                      title={article.title}
                      categoryName={article.category.name}
                      imageUrl={article.coverImageUrl ?? "/placeholder-property.svg"}
                      imageAlt={article.title}
                      publishedAt={article.publishedAt?.toLocaleDateString("es-AR")}
                    />
                  </Reveal>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* 06 — Contacto */}
      <section className="py-20 sm:py-28">
        <div className="mx-auto max-w-[1240px] px-6 sm:px-8">
          <Reveal>
            <ChapterHeading
              index={articles.length > 0 ? "06" : "05"}
              eyebrow="Contacto"
              title="Contanos qué buscás"
              description="Tres toques y te escribimos por WhatsApp con lo que elegiste ya cargado, sin formularios largos."
            />
          </Reveal>
          <Reveal>
            <WhatsAppBrief whatsapp={SITE.whatsapp} />
          </Reveal>

          <Reveal className="mb-16 mt-10">
            <div className="flex flex-wrap items-center justify-between gap-6 border-t border-line pt-8">
              <p className="max-w-md text-[15px] text-ink-soft">
                ¿Querés saber cuánto vale tu propiedad? La tasación es sin costo. Si preferís hablar en persona,{" "}
                <TextLink href="/sucursales">visitá una sucursal</TextLink>.
              </p>
              <Magnetic>
                <Link href="/vender/tasacion" className={buttonVariants({})}>
                  Tasar mi propiedad
                </Link>
              </Magnetic>
            </div>
          </Reveal>

          <Reveal>
            <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
              <p className="text-[13px] uppercase tracking-[0.1em] text-ink-soft">
                Seguinos en Instagram · @{SITE.instagramHandle}
              </p>
              <a
                href={SITE.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[14.5px] font-medium text-brand-dark underline decoration-brand-dark/30 underline-offset-4 hover:decoration-brand-dark"
              >
                Ver perfil
              </a>
            </div>
            <InstagramGrid />
          </Reveal>
        </div>
      </section>
    </main>
  );
}
