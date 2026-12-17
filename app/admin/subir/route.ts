import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

const MAX_BYTES = 1_500_000;

// Se valida por los primeros bytes, no por el tipo que declara el navegador.
function detectMime(b: Uint8Array) {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return "image/png";
  if (b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && b[8] === 0x57 && b[9] === 0x45) return "image/webp";
  return null;
}

export async function POST(request: Request) {
  if (!(await getSession())) return Response.json({ error: "Tu sesión venció. Volvé a entrar." }, { status: 401 });

  const file = (await request.formData()).get("file");
  if (!(file instanceof File)) return Response.json({ error: "No llegó ninguna foto." }, { status: 400 });
  if (file.size > MAX_BYTES) return Response.json({ error: "La foto pesa demasiado." }, { status: 413 });

  const data = new Uint8Array(await file.arrayBuffer());
  const mime = detectMime(data);
  if (!mime) return Response.json({ error: "Ese archivo no es una foto JPG, PNG o WebP." }, { status: 415 });

  const media = await prisma.media.create({ data: { mime, data }, select: { id: true } });
  return Response.json({ url: `/media/${media.id}` });
}
