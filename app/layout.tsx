import type { Metadata, Viewport } from "next";
import { Instrument_Serif, JetBrains_Mono, Manrope } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";
import { CategoryProvider } from "@/components/category-provider";
import { ThemeProvider } from "@/components/theme-provider";
import { DataProvider } from "@/lib/store";

const instrument = Instrument_Serif({
  variable: "--font-instrument",
  subsets: ["latin"],
  display: "swap",
  weight: "400",
  style: ["normal", "italic"],
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Offerly — Placement tracker",
  description:
    "Offerly is a private placement tracker for on-campus and off-campus applications. Every round, one clear view.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#eef3f8" },
    { media: "(prefers-color-scheme: dark)", color: "#050505" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${instrument.variable} ${manrope.variable} ${jetbrains.variable} h-full`}
    >
      <body className="min-h-full bg-bg font-sans text-ink antialiased">
        <ThemeProvider>
          <DataProvider>
            <CategoryProvider>
              {children}
              <Toaster
                position="top-right"
                closeButton
                toastOptions={{
                  style: {
                    background: "var(--surface)",
                    color: "var(--ink)",
                    border: "1px solid var(--line)",
                    borderRadius: "18px",
                    boxShadow: "var(--shadow-card)",
                  },
                }}
              />
            </CategoryProvider>
          </DataProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
