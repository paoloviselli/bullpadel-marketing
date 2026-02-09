import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "MRH Sport — AI Asset Generator",
  description:
    "AI-powered marketing asset generator for MRH Sport. Upload product images, generate professional social media assets.",
};

export default function V1Layout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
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
  );
}
