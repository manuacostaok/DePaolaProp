// Datos de ejemplo para mostrar el panel. SOLO corre contra una base local:
//   npm run db:demo
import "dotenv/config";
import { PrismaClient, LeadStatus, LeadType, EventKind } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const url = process.env.DATABASE_URL ?? "";
const host = url ? new URL(url).hostname : "";
if (!["localhost", "127.0.0.1", "[::1]"].includes(host)) {
  console.error(`seed-demo solo corre contra una base local (host actual: ${host || "sin DATABASE_URL"}).`);
  process.exit(1);
}

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });

const HOUR = 3_600_000;
const DAY = 24 * HOUR;
/** Fecha en hora de Argentina (UTC-3). */
const ar = (local: string) => new Date(`${local}:00-03:00`);

// Números que no existen: nadie recibe un mensaje por error.
const phone = (n: number) => `+54911000000${String(n).padStart(2, "0")}`;

async function events() {
  const office = "Av. Laprida 3731, Villa Martelli";
  const instagram = "https://www.instagram.com/depaolapropiedades1/";
  const list = [
    {
      slug: "la-magia-de-la-navidad-2026",
      title: "La magia de la Navidad llega a De Paola",
      kind: EventKind.EVENTO,
      summary: "Papá Noel en la oficina de Villa Martelli: fotos, cartitas, sorteos y premios.",
      description: "Una tarde para los chicos del barrio: Papá Noel recibe las cartitas, hay fotos, sorteos y premios.\n\nEntrada libre.",
      startsAt: ar("2026-12-16T17:00"),
      endsAt: ar("2026-12-16T19:00"),
      place: office,
      registrationOpen: false,
      externalUrl: instagram,
      isSample: false,
      people: [],
    },
    {
      slug: "sorteo-de-navidad-2026",
      title: "Sorteo de Navidad con Rondi Juguetes",
      kind: EventKind.SORTEO,
      summary: "Tres premios para los chicos. Se participa por Instagram y se sortea en vivo.",
      description:
        "Premios: un metegol junior, un set de básquet y un set de masas Color Dough.\n\nPara participar, en Instagram:\n1. Seguí a @depaolapropiedades1 y a @rondi_juguetes.\n2. Dale me gusta a la publicación.\n3. Etiquetá a 2 personas.\n\nMayores de 18, AMBA. Hasta el 21/12 a las 23:59. Los ganadores tienen 24 hs para responder y retiran el 23/12 en Villa Martelli con DNI.",
      startsAt: ar("2026-12-22T13:00"),
      place: "En vivo por historias de Instagram",
      registrationOpen: false,
      externalUrl: instagram,
      isSample: false,
      people: [],
    },
    {
      slug: "charla-invertir-en-galpones",
      title: "Charla: invertir en galpones y depósitos",
      kind: EventKind.EVENTO,
      summary: "Un café en la oficina para entender qué rinde hoy en la zona industrial de Vicente López.",
      description: "Zonificación, medidas que más se buscan, alquiler contra compra y preguntas abiertas.\n\nCupo reducido. Este evento es un ejemplo para mostrar cómo funciona el panel.",
      startsAt: ar("2027-01-21T18:30"),
      endsAt: ar("2027-01-21T20:00"),
      place: office,
      capacity: 25,
      registrationOpen: true,
      isSample: true,
      people: [
        { name: "Laura Gómez (ejemplo)", companions: 1, attended: false, note: "Tengo un galpón para alquilar" },
        { name: "Martín Ruiz (ejemplo)", companions: 0, attended: false },
        { name: "Sofía Paz (ejemplo)", companions: 2, attended: false },
        { name: "Diego Ferro (ejemplo)", companions: 0, attended: false },
      ],
    },
    {
      slug: "sorteo-bienvenida-ejemplo",
      title: "Sorteo de bienvenida para nuevos vecinos",
      kind: EventKind.SORTEO,
      summary: "Anotate desde la web y participá por una canasta de bienvenida.",
      description: "Sorteo de ejemplo: sirve para probar la inscripción desde la web y el botón «Sortear ganador» del panel.",
      startsAt: ar("2027-02-05T13:00"),
      place: "En vivo por historias de Instagram",
      registrationOpen: true,
      isSample: true,
      people: [
        { name: "Camila Torres (ejemplo)", companions: 0, attended: false },
        { name: "Nicolás Vera (ejemplo)", companions: 0, attended: false },
        { name: "Julieta Sosa (ejemplo)", companions: 0, attended: false },
        { name: "Pablo Ibarra (ejemplo)", companions: 0, attended: false },
        { name: "Valentina Ríos (ejemplo)", companions: 0, attended: false },
        { name: "Tomás Leiva (ejemplo)", companions: 0, attended: false },
      ],
    },
  ];

  let n = 30;
  for (const { people, ...event } of list) {
    await prisma.event.deleteMany({ where: { slug: event.slug } });
    await prisma.event.create({
      data: {
        ...event,
        published: true,
        registrations: { create: people.map((p) => ({ ...p, phone: phone(n++) })) },
      },
    });
  }
  return list.length;
}

async function leads() {
  await prisma.lead.deleteMany({ where: { contactPhone: { startsWith: "+54911000000" } } });
  const agent = await prisma.agent.findFirstOrThrow({ where: { role: "ADMINISTRADOR" }, orderBy: { createdAt: "asc" } });
  const zones = await prisma.neighborhood.findMany({ orderBy: { name: "asc" } });
  const now = Date.now();

  const list: {
    name: string;
    type: LeadType;
    status: LeadStatus;
    source: string;
    ago: number;
    message?: string;
    filtersJson?: Record<string, string | number | boolean>;
    visitIn?: number;
    confirmed?: boolean;
  }[] = [
    { name: "Carolina Méndez", type: "COMPRAR", status: "NUEVO", source: "web", ago: 2 * HOUR, message: "Busco 3 ambientes con balcón.", filtersJson: {} },
    { name: "Federico Álvarez", type: "ALQUILAR", status: "NUEVO", source: "instagram", ago: 5 * HOUR, message: "Busca para alquilar antes de marzo." },
    { name: "Mariana López", type: "TASAR", status: "NUEVO", source: "web", ago: DAY, filtersJson: { propertyType: "CASA", coveredArea: 120, totalArea: 200 } },
    { name: "Ricardo Benítez", type: "VENDER", status: "CONTACTADO", source: "telefono", ago: 2 * DAY, message: "Quiere vender un PH y comprar más grande.", visitIn: DAY + 3 * HOUR, confirmed: true },
    { name: "Lucía Fernández", type: "COMPRAR", status: "EN_PROCESO", source: "oficina", ago: 5 * DAY, visitIn: 3 * DAY, confirmed: false },
    { name: "Gustavo Peralta", type: "INVERTIR", status: "EN_PROCESO", source: "whatsapp", ago: 8 * DAY, message: "Interesado en Campus Norte.", filtersJson: { investmentType: "pozo", budgetMax: 90000 } },
    { name: "Andrea Molina", type: "ALQUILAR", status: "CERRADO", source: "web", ago: 20 * DAY },
  ];

  // Dos personas buscan justo algo que está publicado, para ver el cruce en el panel.
  const sale = await prisma.property.findFirst({
    where: { status: "ACTIVA", operationType: "VENTA", currency: "USD", price: { not: null } },
    orderBy: { createdAt: "asc" },
    include: { location: true },
  });
  const rental = await prisma.property.findFirst({
    where: { status: "ACTIVA", operationType: "ALQUILER" },
    orderBy: { createdAt: "asc" },
    include: { location: true },
  });
  const wanted: Record<string, { zone: string; filters: Record<string, string | number> }> = {};
  if (sale) wanted["Carolina Méndez"] = { zone: sale.location.neighborhoodId, filters: { propertyType: sale.propertyType, budgetMax: Math.round(Number(sale.price) * 1.05) } };
  if (rental) wanted["Federico Álvarez"] = { zone: rental.location.neighborhoodId, filters: { propertyType: rental.propertyType } };

  for (const [i, item] of list.entries()) {
    const { name, ago, visitIn, confirmed, ...data } = item;
    const lead = await prisma.lead.create({
      data: {
        ...data,
        contactName: `${name} (ejemplo)`,
        contactPhone: phone(i + 1),
        createdAt: new Date(now - ago),
        agentId: agent.id,
        neighborhoodId: wanted[name]?.zone ?? zones[i % zones.length]?.id,
        ...(wanted[name] ? { filtersJson: wanted[name].filters } : {}),
      },
    });
    if (visitIn) {
      await prisma.appointment.create({
        data: { leadId: lead.id, agentId: agent.id, preferredDate: new Date(now + visitIn), confirmed: confirmed ?? false },
      });
    }
  }
  return list.length;
}

async function subscribers() {
  const list = [
    { email: "ana@example.com", segment: "COMPRADOR" as const },
    { email: "jorge@example.com", segment: "INVERSOR" as const },
    { email: "paula@example.com", segment: "VENDEDOR" as const },
  ];
  for (const s of list) {
    await prisma.newsletterSubscriber.upsert({ where: { email: s.email }, update: {}, create: s });
  }
  return list.length;
}

async function main() {
  console.log(`Eventos: ${await events()}`);
  console.log(`Consultas de ejemplo: ${await leads()}`);
  console.log(`Suscriptores de ejemplo: ${await subscribers()}`);
}

main().finally(() => prisma.$disconnect());
