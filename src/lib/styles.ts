import type { StyleReference } from "@/types/styles";

export const STYLE_REFERENCES: StyleReference[] = [
  {
    id: "editorial",
    name: "Editorial",
    description: "Magazine-quality product photography with dramatic lighting",
    imagePath: "/styles/editorial.svg",
    promptModifier:
      "editorial magazine photography, dramatic studio lighting, high-end product shoot, professional advertising",
    tags: ["professional", "dramatic", "studio"],
    gradient: "linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)",
  },
  {
    id: "minimalist",
    name: "Minimalist",
    description: "Clean, minimal composition with ample negative space",
    imagePath: "/styles/minimalist.svg",
    promptModifier:
      "minimalist product photography, clean white background, ample negative space, simple composition, studio lighting",
    tags: ["clean", "simple", "modern"],
    gradient: "linear-gradient(135deg, #f5f5f5 0%, #e8e8e8 50%, #d4d4d4 100%)",
  },
  {
    id: "vibrant",
    name: "Vibrant",
    description: "Bold colors and energetic compositions",
    imagePath: "/styles/vibrant.svg",
    promptModifier:
      "vibrant colorful product photography, bold saturated colors, energetic dynamic composition, neon accents",
    tags: ["colorful", "energetic", "bold"],
    gradient: "linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f7971e 100%)",
  },
  {
    id: "dramatic",
    name: "Dramatic",
    description: "High contrast with deep shadows and spotlight effects",
    imagePath: "/styles/dramatic.svg",
    promptModifier:
      "dramatic dark product photography, high contrast, single spotlight effect, deep shadows, moody atmosphere, black background",
    tags: ["dark", "moody", "contrast"],
    gradient: "linear-gradient(135deg, #0c0c0c 0%, #1a1a1a 50%, #2d1b4e 100%)",
  },
  {
    id: "action",
    name: "Action Sports",
    description: "Athletic lifestyle imagery with dynamic action feel",
    imagePath: "/styles/action.svg",
    promptModifier:
      "athletic sports product photography, dynamic action feel, motion blur accents, sports lifestyle, outdoor court setting, energetic",
    tags: ["athletic", "action", "dynamic"],
    gradient: "linear-gradient(135deg, #f97316 0%, #dc2626 50%, #7c2d12 100%)",
  },
  {
    id: "lifestyle",
    name: "Lifestyle",
    description: "Natural setting, warm golden-hour lifestyle photography",
    imagePath: "/styles/lifestyle.svg",
    promptModifier:
      "lifestyle product photography, natural outdoor setting, warm golden hour lighting, in-context use, Mediterranean feel",
    tags: ["natural", "outdoor", "warm"],
    gradient: "linear-gradient(135deg, #f4e4ba 0%, #d4a853 50%, #8b6914 100%)",
  },
];
