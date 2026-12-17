import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { getCloudflareContext } from "@opennextjs/cloudflare";

// En Cloudflare Workers una conexión abierta por una visita no se puede usar en
// otra: hace falta un cliente por pedido. En Node (desarrollo, pruebas, build)
// alcanza con uno solo para todo el proceso.
function createClient(maxUses?: number) {
  return new PrismaClient({
    adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL, maxUses }),
    // Los datos de acceso no salen de la base salvo que una consulta los pida.
    omit: { agent: { passwordHash: true, failedLoginCount: true, lockedUntil: true } },
  });
}

type Client = ReturnType<typeof createClient>;

const globalForPrisma = globalThis as unknown as { prisma?: Client };
const perRequest = new WeakMap<object, Client>();

function requestContext(): object | null {
  if (typeof navigator === "undefined" || navigator.userAgent !== "Cloudflare-Workers") return null;
  try {
    return getCloudflareContext().ctx;
  } catch {
    return null;
  }
}

function currentClient(): Client {
  const context = requestContext();
  if (!context) return (globalForPrisma.prisma ??= createClient());
  let client = perRequest.get(context);
  if (!client) perRequest.set(context, (client = createClient(1)));
  return client;
}

export const prisma = new Proxy({} as Client, {
  get(_target, property) {
    const client = currentClient();
    const value = Reflect.get(client, property, client);
    return typeof value === "function" ? value.bind(client) : value;
  },
});
