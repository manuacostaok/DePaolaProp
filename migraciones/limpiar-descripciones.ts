// Limpieza de textos antes de publicar. Quita de las fichas la frase "Publicada actualmente por De Paola Propiedades en Zonaprop…".
// Sin --aplicar solo muestra qué cambiaría.
//   npx tsx migraciones/limpiar-descripciones.ts
//   npx tsx migraciones/limpiar-descripciones.ts --aplicar
import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
const SENTENCE = /\s*Publicad[oa] actualmente por De Paola Propiedades en [^."]*\./g;

async function main() {
  const apply = process.argv.includes("--aplicar");
  const properties = await prisma.property.findMany({
    where: { description: { contains: "actualmente por De Paola Propiedades en" } },
    select: { id: true, slug: true, description: true },
  });
  for (const property of properties) {
    const description = property.description.replace(SENTENCE, "").trim();
    if (description === property.description) continue;
    console.log(`${apply ? "corregida" : "cambiaría"}: ${property.slug}`);
    if (apply) await prisma.property.update({ where: { id: property.id }, data: { description } });
  }
  console.log(`Fichas con la frase: ${properties.length}`);

  // Las notas de relleno pasan a borrador (se pueden reescribir y publicar desde el panel).
  const filler = { body: { startsWith: "Artículo de ejemplo" }, publishedAt: { not: null } };
  if (apply) console.log(`Notas de ejemplo en borrador: ${(await prisma.article.updateMany({ where: filler, data: { publishedAt: null } })).count}`);
  else console.log(`Pasarían a borrador: ${await prisma.article.count({ where: filler })} notas de ejemplo`);
}

main().finally(() => prisma.$disconnect());
