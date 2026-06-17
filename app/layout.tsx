import type { Metadata } from "next";
import { Google_Sans, Funnel_Display, JetBrains_Mono, Noto_Sans_Ethiopic } from "next/font/google";
import { ViewTransitions } from "next-view-transitions";
import { LanguageProvider } from "@/lib/context/LanguageContext";
import { LanguageLayout } from "././LanguageLayout";
import { Providers } from "./Providers";
import "./globals.css";

/* ─────────────────────────────────────────────────────────────────────────
   Font roles — swap these per project.
   - fontSans:    body text (font-sans / font-body)
   - fontDisplay: headings & display copy (font-display / font-heading)
   - fontMono:    eyebrows, labels, data (font-mono)
   - Accent font could be used if necessary
   ───────────────────────────────────────────────────────────────────────── */
const fontSans = Google_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const fontDisplay = Funnel_Display({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-display",
  display: "swap",
});

const fontMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-mono",
  display: "swap",
});

const fontEthiopic = Noto_Sans_Ethiopic({
  subsets: ["ethiopic"],
  variable: "--font-ethiopic",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Maraki Furniture",
    template: "%s | Maraki Furniture",
  },
  description: "Handcrafted Ethiopian furniture blending artistry and modern design.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ViewTransitions>
      <LanguageProvider>
        <LanguageLayout
          fontSansVar={fontSans.variable}
          fontDisplayVar={fontDisplay.variable}
          fontMonoVar={fontMono.variable}
          fontEthiopicVar={fontEthiopic.variable}
        >
          <Providers>{children}</Providers>
        </LanguageLayout>
      </LanguageProvider>
    </ViewTransitions>
  );
}
