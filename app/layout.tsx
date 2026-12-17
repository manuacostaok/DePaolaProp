import type { Metadata, Viewport } from "next";
import { Newsreader, Jost } from "next/font/google";
import { GoogleAnalytics } from "@next/third-parties/google";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { WhatsAppFloat } from "@/components/layout/whatsapp-float";
import { PublicOnly } from "@/components/layout/public-only";
import { OrganizationSchema } from "@/components/seo/organization-schema";
import { SITE_URL } from "@/lib/site-url";
import "./globals.css";

// Fase 20/22 del plan — sin NEXT_PUBLIC_GA_MEASUREMENT_ID seteada, no se
// renderiza nada (nunca un script roto con un ID vacío). El ID real
// todavía no existe — lo carga quien tenga acceso a la cuenta de GA4 de
// De Paola (variable ya documentada en .env.example desde antes).
const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;

// Equivalentes gratuitos de Sainte Colombe / Euclid Circular A (de pago,
// ver reference/STYLE_GUIDE.md) para la estética tipo elliman.com.
const newsreader = Newsreader({
  subsets: ["latin"],
  variable: "--font-newsreader",
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
  display: "swap",
});

const jost = Jost({
  subsets: ["latin"],
  variable: "--font-jost",
  weight: ["300", "400", "500", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "De Paola Propiedades — Zona Norte, Buenos Aires",
    template: "%s | De Paola Propiedades",
  },
  description: "Inmobiliaria líder en Zona Norte, Buenos Aires: venta, alquiler y tasación de casas, departamentos y PH. Más de 20 años de trayectoria, con base en Villa Martelli.",
  // Fallback para Home (app/page.tsx no define metadata propio, hereda
  // todo este objeto) — el resto de las páginas define su propio
  // `alternates.canonical` y lo pisa.
  alternates: { canonical: "/" },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "De Paola",
  },
  openGraph: {
    type: "website",
    locale: "es_AR",
    siteName: "De Paola Propiedades",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#00385C",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={`${newsreader.variable} ${jost.variable}`}>
      <body>
        <OrganizationSchema />
        <PublicOnly>
          <Header />
        </PublicOnly>
        {children}
        <PublicOnly>
          <Footer />
          <WhatsAppFloat />
        </PublicOnly>
        {GA_MEASUREMENT_ID && <GoogleAnalytics gaId={GA_MEASUREMENT_ID} />}
      </body>
    </html>
  );
}
