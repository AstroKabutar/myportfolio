import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans, Space_Grotesk } from "next/font/google";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import ChatWidget from "@/components/ChatWidget";
import "./globals.css";

const display = Space_Grotesk({ subsets: ["latin"], weight: ["500", "700"], variable: "--font-display" });
const body = IBM_Plex_Sans({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-body" });
const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400"], variable: "--font-mono" });

export const metadata: Metadata = {
  title: { default: "Shahin Sheikh", template: "%s · Shahin Sheikh" },
  description: "Certified AWS cloud engineer. Cloud projects, articles and my photography.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0b0d15" },
    { media: "(prefers-color-scheme: light)", color: "#f6f7fb" },
  ],
};

// Runs before paint so a saved light theme doesn't flash dark first.
const themeScript = `try{var t=localStorage.getItem("theme");if(t!=="light"&&t!=="dark")t="dark";document.documentElement.className=document.documentElement.className.replace(/\\b(dark|light)\\b/g,"").trim()+" "+t}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable} dark`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <div className="wrap">
          <SiteHeader />
          {children}
          <div className="footer-gap" />
          <SiteFooter />
        </div>
        <ChatWidget />
      </body>
    </html>
  );
}
