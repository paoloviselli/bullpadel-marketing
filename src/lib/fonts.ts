import {
  Inter,
  JetBrains_Mono,
  Instrument_Serif,
  DM_Sans,
  Playfair_Display,
  Source_Sans_3,
  Plus_Jakarta_Sans,
  Syne,
} from "next/font/google";

// V1 - Command Center
export const syne = Syne({
  subsets: ["latin"],
  variable: "--font-syne",
  display: "swap",
});

export const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

// V2 - Guided Flow
export const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-instrument-serif",
  display: "swap",
});

export const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
});

// V3 - Creative Canvas
export const playfairDisplay = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

export const sourceSans3 = Source_Sans_3({
  subsets: ["latin"],
  variable: "--font-source-sans",
  display: "swap",
});

// V4 - Studio Workspace
export const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

// V5 + shared
export const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const allFontVariables = [
  syne.variable,
  jetbrainsMono.variable,
  instrumentSerif.variable,
  dmSans.variable,
  playfairDisplay.variable,
  sourceSans3.variable,
  plusJakartaSans.variable,
  inter.variable,
].join(" ");
