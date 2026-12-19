import type { Metadata, Viewport } from "next";
import { Geist_Mono, Inter } from "next/font/google";
import "./globals.css";

// Inter for everything readable, Geist Mono for small labels and numbers.
const body = Inter({ subsets: ["latin"], variable: "--font-body" });
const code = Geist_Mono({ subsets: ["latin"], variable: "--font-code" });

export const metadata: Metadata = {
  title: { default: "Placement Gyan · RVCE", template: "%s · Placement Gyan" },
  description: "Senior placement and internship experiences, and resume-to-company fit for RVCE final-years.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f3f5fa" },
    { media: "(prefers-color-scheme: dark)", color: "#0e1220" },
  ],
};

// Sets the theme before first paint so the page never flashes the wrong colours.
const themeScript = `try{var t=localStorage.getItem("theme");if(t==="dark"||(!t&&matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.classList.add("dark")}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={`${body.variable} ${code.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-dvh antialiased">
        <a href="#main" className="absolute -top-20 left-3 z-50 rounded-lg border border-line bg-surface px-4 py-2 font-semibold shadow-flat focus:top-3">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
