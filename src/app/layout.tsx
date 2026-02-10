import type { Metadata } from "next";
import { allFontVariables } from "@/lib/fonts";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

export const metadata: Metadata = {
  title: "MRH Sport — AI Asset Generator",
  description:
    "AI-powered marketing asset generator for MRH Sport. Upload product images, generate professional social media assets.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${allFontVariables} antialiased`}>
        <div
          className="font-[family-name:var(--font-inter)] text-[#1a1a1a] min-h-screen"
          style={{
            backgroundColor: "#f8f8f8",
            backgroundImage:
              "radial-gradient(circle, rgba(0,0,0,0.03) 1px, transparent 1px)",
            backgroundSize: "24px 24px",
          }}
        >
          {children}
        </div>
        <Toaster />
      </body>
    </html>
  );
}
