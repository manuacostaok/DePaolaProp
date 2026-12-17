# Publicar en Cloudflare Workers

Estado al 17/12/2026: **publicado en prueba** en https://depaola-prop.pages.dev (usa la base de producción). Hecho: plan Workers Paid, copia de la base en `../backups/`, migración, D1 `depaola-tags`, R2 `depaola-cache`, secretos `DATABASE_URL` y `AUTH_SECRET`. Falta: limpieza de textos (paso 6), dominio y apagar Vercel (paso 7).

El Worker corre pegado a la base (`placement.region` en `wrangler.jsonc`, Neon en us-east-2). Sin eso las páginas con consultas tardaban unos 6 s; con eso, entre 0,6 y 2 s. Si la base se muda de región, hay que cambiarlo.

## Dirección

`cloudflare-pages/` es un proyecto de Pages (`depaola-prop`) que solo le pasa los pedidos al Worker `depaola-propiedades`, así la dirección no lleva el nombre de la cuenta. El Worker tiene `workers_dev` apagado. Se publica una sola vez; las publicaciones siguientes del Worker (`npm run cf:deploy`) ya se ven ahí.

Al definir la dirección final, compilar con `NEXT_PUBLIC_SITE_URL` igual a ella.

## Medición

| | Este proyecto | Plan gratis | Plan pago (Workers Paid, US$5/mes) |
|---|---|---|---|
| Tamaño comprimido del Worker | 3,7 MB | 3 MB | 10 MB |
| CPU de un login (bcrypt) | ~64 ms | 10 ms | 30 s por defecto |

No entra en el gratis. Hace falta el plan **Workers Paid** (tener una tarjeta cargada no es lo mismo: hay que confirmar que el plan esté activo).

## Cuidado: el `.env` viaja dentro del paquete

`opennextjs-cloudflare build` copia las variables de `.env` al Worker. Compilar en una carpeta cuyo `.env` tenga **solo** lo que producción necesita (o ninguno) y cargar los secretos con `wrangler secret put`. Nunca publicar un paquete compilado con el `.env` local: apunta a `localhost` y trae la clave de ejemplo.

## Comandos

- `npm run cf:build` compila. En Windows, antes: `$env:NODE_OPTIONS="--require ./scripts/windows-junctions.cjs"`
- `npm run cf:preview` levanta el simulador local.
- `PW_BASE_URL=http://localhost:8788 npx playwright test` corre las pruebas contra el simulador.
- `npm run cf:deploy` publica.

## Antes de la primera publicación (en este orden)

1. Copia de seguridad de la base de producción (Neon).
2. Correr `migraciones/2026-12-17-panel-y-eventos.sql` en producción.
3. Crear en la cuenta: bucket R2 `depaola-cache` y base D1 `depaola-tags`; pegar el `database_id` en `wrangler.jsonc`.
4. `wrangler secret put DATABASE_URL` y `wrangler secret put AUTH_SECRET` (uno nuevo).
5. Compilar con `NEXT_PUBLIC_SITE_URL` igual a la dirección final (si no, los enlaces de Compartir, los carteles con QR y el cruce siguen apuntando a Vercel). Publicar y probar en la dirección `*.workers.dev`.
6. Correr `migraciones/limpiar-descripciones.ts --aplicar` contra producción (limpia las descripciones y pasa a borrador las notas de ejemplo). Sin `--aplicar` solo muestra qué haría.
7. Recién ahí apuntar el dominio y apagar Vercel.

## Qué cambió para Cloudflare

- `lib/prisma.ts`: un cliente de base por pedido en Workers.
- `middleware.ts` reemplaza a `proxy.ts` (el soporte de proxy es experimental). Solo mira la firma; cada pantalla del panel confirma la sesión contra la base. **Toda pantalla nueva del panel tiene que llamar a `requirePageSession()`.**
- `next.config.ts`: incluye `pg-cloudflare` en el rastreo de archivos.
