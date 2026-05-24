import type { Metadata } from "next";
import { Fraunces, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { LanguageProvider } from "@/context/LanguageContext";
import { FavoritesProvider } from "@/context/FavoritesContext";
import SmoothScroll from "@/components/SmoothScroll";
import Cursor from "@/components/Cursor";
import Loader from "@/components/Loader";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
  weight: "variable",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
  weight: "variable",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
  weight: "variable",
});

export const metadata: Metadata = {
  title: {
    template: "%s | DaKar Rentals",
    default: "DaKar Rentals — L'immobilier dakarois réinventé",
  },
  description:
    "Découvrez les plus belles propriétés à louer à Dakar et sur la Petite Côte. Villas, appartements, studios de prestige à Almadies, Mermoz, Plateau, Saly et plus.",
  keywords: [
    "location immobilier Dakar",
    "villa à louer Dakar",
    "appartement Almadies",
    "immobilier Saly",
    "agence immobilière Sénégal",
  ],
  openGraph: {
    type: "website",
    locale: "fr_SN",
    alternateLocale: "en_US",
    siteName: "DaKar Rentals",
    title: "DaKar Rentals — L'immobilier dakarois réinventé",
    description:
      "Les plus belles propriétés à louer à Dakar et sur la Petite Côte du Sénégal.",
  },
  twitter: {
    card: "summary_large_image",
    title: "DaKar Rentals",
    description: "L'immobilier dakarois réinventé.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="fr"
      className={`${fraunces.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body>
        <LanguageProvider>
          <FavoritesProvider>
            <SmoothScroll>
              <Loader />
              <Cursor />
              <Header />
              <main>{children}</main>
              <Footer />
            </SmoothScroll>
          </FavoritesProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
