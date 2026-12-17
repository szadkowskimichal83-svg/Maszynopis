import type { Metadata } from "next";
import { Newsreader, Source_Sans_3, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import { SITE } from "@/lib/site";

const newsreader = Newsreader({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-newsreader",
  display: "swap",
});

const sourceSans = Source_Sans_3({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600"],
  variable: "--font-source-sans",
  display: "swap",
});

const ibmMono = IBM_Plex_Mono({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500"],
  variable: "--font-ibm-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: `${SITE.name} — Polski asystent pisania książek i oko redaktora`,
  description:
    "Pracownia dla autorów książek: konspekt rozdziałów, strony znormalizowane, arkusze wydawnicze i asystent redakcyjny oparty na warsztacie redaktora z 20-letnim doświadczeniem.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pl"
      data-theme="pracownia"
      className={`${newsreader.variable} ${sourceSans.variable} ${ibmMono.variable}`}
    >
      <body className="antialiased">{children}</body>
    </html>
  );
}
