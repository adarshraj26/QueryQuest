import type { Metadata } from "next";
import {
  Caveat,
  Instrument_Serif,
  Inter,
  JetBrains_Mono,
} from "next/font/google";
import "./globals.css";
import { AppProviders } from "@/components/providers/AppProviders";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
});

const caveat = Caveat({
  variable: "--font-caveat",
  subsets: ["latin"],
  weight: ["600", "700"],
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-serif-editorial",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: {
    default: "QueryQuest — Interactive SQL Learning & Practice Platform",
    template: "%s | QueryQuest",
  },
  description:
    "Master PostgreSQL and MySQL through interactive lessons, visual query execution, real-world analytics projects, technical interview prep, and SQL detective mysteries.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme="midnight-violet"
      data-color-mode="dark"
      suppressHydrationWarning
      className={`${inter.variable} ${jetbrainsMono.variable} ${caveat.variable} ${instrumentSerif.variable} dark h-full antialiased`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var id=localStorage.getItem('queryquest_theme_v1');if(!id)return;var light=['crisp-paper','warm-sand','sky-daylight','mint-studio'];var mode=light.indexOf(id)!==-1?'light':'dark';var r=document.documentElement;r.setAttribute('data-theme',id);r.setAttribute('data-color-mode',mode);r.classList.toggle('dark',mode==='dark');r.classList.toggle('light',mode==='light');r.style.colorScheme=mode;}catch(e){}})();`,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-[#0B0D12] text-[#F3F5F9] selection:bg-[#8B5CF6]/30 selection:text-white">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
