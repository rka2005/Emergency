import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Sasta Bazar | India's Most Affordable 1-Hour Medicine Delivery",
  description: "Get all medicines at guaranteed minimal prices with lightning-fast 1-hour doorstep delivery, 24/7 pharmacist support, easy 3-day returns, and instant prescription upload.",
  icons: {
    icon: "/sasta-bazar.png",
    shortcut: "/sasta-bazar.png",
    apple: "/sasta-bazar.png",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
