# Publicar en Cloudflare Workers

Estado al 17/12/2026: preparado y probado en el simulador local (pruebas completas). **Todavía no se publicó nada.**

Hecho el 17/12/2026: plan Workers Paid confirmado, copia de producción en `../backups/`, migración aplicada en producción y base D1 `depaola-tags` creada. Falta: habilitar R2 en el panel de Cloudflare, crear el bucket, publicar y cargar los secretos (pasos 3 a 7).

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
