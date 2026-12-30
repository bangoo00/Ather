import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans_Arabic } from "next/font/google";
import type { ReactNode } from "react";
import { AppProvider } from "@/components/AppProvider";
import { AppShell } from "@/components/AppShell";
import { THEME_KEY } from "@/lib/constants";
import "./globals.css";

const plexArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-plex-arabic",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "أثر — دفترك الهادئ",
    template: "%s · أثر",
  },
  description:
    "أثر: دفتر شخصي هادئ لمتابعة الصلوات والسنن والعادات والنوم واليوميات، مع مراجعة شهرية واضحة.",
  applicationName: "أثر",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#FAF9F6",
};

const THEME_INIT_SCRIPT = `(function(){try{var saved=localStorage.getItem("${THEME_KEY}");document.documentElement.dataset.theme=saved==="dark"?"dark":"light";}catch(e){document.documentElement.dataset.theme="light";}})();`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className={plexArabic.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-screen bg-paper font-sans text-ink antialiased">
        <AppProvider>
          <AppShell>{children}</AppShell>
        </AppProvider>
      </body>
    </html>
  );
}
