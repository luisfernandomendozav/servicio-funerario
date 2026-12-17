import type { Metadata } from "next";
import { Inter, Lora } from "next/font/google";
import "./globals.css";
import { brand } from "@/config/brand";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const lora = Lora({
  variable: "--font-lora",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: `${brand.name} — ${brand.shortDescription}`,
    template: `%s · ${brand.name}`,
  },
  description: brand.shortDescription,
  robots: { index: false, follow: false }, // No indexar: proyecto en desarrollo.
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-MX" className={`${inter.variable} ${lora.variable} h-full`}>
      <body className="min-h-full flex flex-col bg-marfil text-tinta">
        {children}
      </body>
    </html>
  );
}
