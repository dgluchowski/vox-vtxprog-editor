import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Fraunces, Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
});

const title = "Vtx Bench";
const description =
  "Edit VOX Tone Room program banks in the browser for VT20X, VT40X, VT100X, VX50 GTV, VX II, Cambridge50, Adio GT, and Adio BS.";

export const metadata: Metadata = {
  metadataBase: new URL("https://dgluchowski.github.io/vox-vtxprog-editor/"),
  title,
  description,
  openGraph: {
    title,
    description,
    url: "https://dgluchowski.github.io/vox-vtxprog-editor/",
    siteName: title,
    type: "website",
    images: [
      {
        url: "https://dgluchowski.github.io/vox-vtxprog-editor/og.png",
        width: 1440,
        height: 900,
        alt: "Vtx Bench editor showing a VT program bank",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["https://dgluchowski.github.io/vox-vtxprog-editor/og.png"],
  },
};

const lookBoot = `(function(){try{var p=new URLSearchParams(location.search);var look=p.get("look");var root=document.documentElement;if(look==="a"||look==="b"||look==="c"){root.setAttribute("data-look",look);}if(look==="c"){var theme=p.get("theme")==="dark"?"dark":"light";root.setAttribute("data-theme",theme);if(theme==="dark")root.classList.add("dark");root.style.colorScheme=theme;}}catch(e){}})();`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${fraunces.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: lookBoot }} />
      </head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
