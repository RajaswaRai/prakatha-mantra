import type { Metadata } from "next";
import { Suspense } from "react";
import { JetBrains_Mono, Newsreader, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import { SKRIP_TEMA } from "@/lib/tema";
import { Providers } from "@/components/providers";
import { FokusRute } from "@/components/shell/FokusRute";

const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta", display: "swap" });
const newsreader = Newsreader({ subsets: ["latin"], variable: "--font-newsreader", style: ["normal", "italic"], display: "swap" });
const jetbrains = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Mantra · Pusat Kemahasiswaan Universitas Nusantara", template: "%s · Mantra" },
  description: "Satu pintu untuk organisasi, acara, dan tulisan mahasiswa Universitas Nusantara.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={cn(jakarta.variable, newsreader.variable, jetbrains.variable, "h-full antialiased")}
    >
      <head>
        {/* Anti-kedip tema: set data-theme sebelum cat pertama (mantra:v1:tema = terang|gelap|sistem). */}
        <script dangerouslySetInnerHTML={{ __html: SKRIP_TEMA }} />
        {/* Isi diatur ProviderTema dari token --mt-bg-page */}
        <meta name="theme-color" content="" />
      </head>
      <body className="min-h-full bg-bg-page font-ui text-text-primary">
        <a
          href="#konten-utama"
          className="mt-label-m sr-only z-[100] rounded-md bg-action-primary px-4 py-3 text-text-on-brand focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          Lewati ke konten utama
        </a>
        <Providers>
          {children}
          <Suspense fallback={null}>
            <FokusRute />
          </Suspense>
        </Providers>
      </body>
    </html>
  );
}
