import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Providers from "@/components/providers";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Sports Finder TJ | Book Sports Fields & Stadiums in Dushanbe",
  description: "Instant access to the best neighborhood stadiums and sports fields in Dushanbe. Book Sino, Somoni, Firdavsi, and Shohmansur's premium sports facilities in seconds.",
  keywords: ["sports", "stadium booking", "Dushanbe", "Tajikistan", "football pitch", "futsal arena", "book field"],
  authors: [{ name: "Dushanbe Sports Platform" }],
  openGraph: {
    title: "Sports Finder TJ | Book Fields in Dushanbe",
    description: "Book futsal arenas and stadiums instantly in Dushanbe.",
    type: "website",
  }
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased dark`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground" suppressHydrationWarning>
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
