import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import Aurora from "@/components/Aurora";
import { ThemeProvider } from "@/components/ThemeProvider";

const inter = localFont({
  src: "./fonts/inter-latin-wght-normal.woff2",
  weight: "100 900",
  variable: "--font-inter",
  display: "swap",
});

const mono = localFont({
  src: "./fonts/jetbrains-mono-latin-wght-normal.woff2",
  weight: "100 800",
  variable: "--font-mono",
  display: "swap",
  preload: false,
});

const title = "Abdulrahman Elsharqawi | Senior Software Engineer";
const description =
  "Senior Software Engineer in Riyadh with 6+ years of experience. Builds products end to end with React, TypeScript, Python and Go, uses AI every day, and works on fintech and AI compliance platforms.";

export const metadata: Metadata = {
  metadataBase: new URL("https://sharqawi.dev"),
  title,
  description,
  keywords: [
    "Software Engineer",
    "React",
    "TypeScript",
    "Python",
    "Go",
    "Full Stack",
    "AI engineering",
    "Claude Code",
    "Next.js",
    "Abdulrahman Elsharqawi",
  ],
  authors: [{ name: "Abdulrahman Elsharqawi" }],
  openGraph: { title, description, type: "website", url: "/" },
};

export const viewport: Viewport = { themeColor: "#070a09" };

// Sets the theme before the first paint, so the page never flashes the wrong one.
const themeScript = `try{var t=localStorage.getItem("theme");if(t==="dark"||(!t&&matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.classList.add("dark")}catch(e){}`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${inter.variable} ${mono.variable}`} suppressHydrationWarning>
      <body className="font-sans antialiased">
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <ThemeProvider>
          <Aurora />
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
