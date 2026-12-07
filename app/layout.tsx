import type { Metadata } from "next";
import { Manrope, IBM_Plex_Mono } from "next/font/google";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { siteUrl } from "@/lib/metadata";
import "./globals.css";

const sans = Manrope({
  subsets: ["latin"],
  variable: "--font-ui",
  display: "swap",
});
const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-code",
  display: "swap",
});
const themeScript = `(function(){try{var t=localStorage.getItem('theme');document.documentElement.dataset.theme=t==='dark'||t==='light'?t:matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}catch(e){document.documentElement.dataset.theme=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}var m=matchMedia('(prefers-color-scheme: dark)');m.addEventListener('change',function(e){try{if(!localStorage.getItem('theme'))document.documentElement.dataset.theme=e.matches?'dark':'light'}catch(e){}})})()`;
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Han Thar Htet Aung · Cybersecurity Portfolio",
    template: "%s · Han Thar Htet Aung",
  },
  description:
    "Cybersecurity student at UIT Yangon. Explore mobile security labs, Python security tools, and serverless development projects.",
  applicationName: "Han Thar Htet Aung Portfolio",
  authors: [{ name: "Han Thar Htet Aung" }],
};
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className={`${sans.variable} ${mono.variable}`}>
        <a className="skip-link" href="#main-content">
          Skip to content
        </a>
        <Navbar />
        <main id="main-content" className="container" tabIndex={-1}>
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
