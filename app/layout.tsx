import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "EdgeQuity: Equity research, distilled",
  description: "Hand-picked stock ideas with clear, concise research and verdicts.",
  icons: {
    icon: "/logo.png",
    shortcut: "/logo.png",
    apple: "/logo.png",
  },
};

const navLinks = [
  { href: "/", label: "Ideas" },
  { href: "/methodology", label: "Methodology" },
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body className="min-h-screen bg-[#FAFAFA] font-sans text-slate-800 antialiased">
        <header className="border-b border-slate-200 bg-white">
          <nav className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-4 sm:gap-5">
            <Link href="/" className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-slate-900">
              <Image
                src="/logo.png"
                alt=""
                width={34}
                height={34}
                className="h-8 w-8 rounded-lg object-contain"
                priority
              />
              <span>
                Edge<span className="text-emerald-600">Quity</span>
              </span>
            </Link>
            <div className="flex items-center gap-2 text-sm font-medium text-slate-600">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 leading-none transition hover:border-slate-400 hover:bg-slate-50 hover:text-slate-950"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </nav>
        </header>
        <main className="mx-auto max-w-7xl px-4 py-10">{children}</main>
      </body>
    </html>
  );
}
