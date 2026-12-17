import QRCode from "qrcode";
import { cn } from "@/lib/cn";

/** QR como SVG generado en el servidor: nítido al imprimir y sin JavaScript. */
export async function QrCode({ value, label, className }: { value: string; label: string; className?: string }) {
  const svg = await QRCode.toString(value, { type: "svg", margin: 0, color: { dark: "#002740", light: "#ffffff" } });
  return <span role="img" aria-label={label} className={cn("block [&>svg]:size-full", className)} dangerouslySetInnerHTML={{ __html: svg }} />;
}
