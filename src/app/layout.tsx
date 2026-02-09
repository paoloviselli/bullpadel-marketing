import type { Metadata } from "next";
import { allFontVariables } from "@/lib/fonts";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

export const metadata: Metadata = {
  title: "MRH Sport — AI Asset Generator",
  description:
    "AI-powered marketing asset generator for MRH Sport products.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${allFontVariables} antialiased`}>
        {children}
        <Toaster />
      </body>
    </html>
  );
}
