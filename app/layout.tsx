import type { Metadata } from "next";
import "./globals.css";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";

export const metadata: Metadata = {
  title: { default: "PlantMamaLabs | Product engineering studio", template: "%s | PlantMamaLabs" },
  description: "We help founders design, build and scale software, from MVPs to cloud-native platforms and AI-powered products.",
  metadataBase: new URL("https://www.plantmamalabs.xyz"),
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><Header /><main>{children}</main><Footer /></body></html>;
}
