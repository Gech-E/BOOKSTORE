import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

import Providers from "@/components/providers";
import ChatBot from "@/components/chatbot";
import { Toaster } from "@/components/toaster";

export const metadata: Metadata = {
  title: "NexusBooks — Discover Your Next Great Read",
  description: "A premium online bookstore with AI-powered recommendations, vast collection, and seamless shopping experience.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} font-sans antialiased min-h-screen flex flex-col`}>
        <Providers>
          {children}
          <ChatBot />
          <Toaster />
        </Providers>
      </body>
    </html>
  );
}
