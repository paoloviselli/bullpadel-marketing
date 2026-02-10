import type { StyleReference } from "@/types/styles";

export const STYLE_REFERENCES: StyleReference[] = [
  {
    id: "editorial",
    name: "Editorial",
    description: "Clean studio look, high-end e-commerce feel",
    imagePath: "/styles/editorial.svg",
    promptModifier:
      "Clean white or light grey studio background, soft even lighting from above and sides, subtle drop shadow beneath the product, product centered in frame, high-end e-commerce photography feel, sharp focus on every product detail, professional advertising quality.",
    tags: ["professional", "studio", "clean"],
    gradient: "linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)",
  },
  {
    id: "minimalist",
    name: "Minimalist",
    description: "Muted tones, geometric accents, Scandinavian",
    imagePath: "/styles/minimalist.svg",
    promptModifier:
      "Solid muted color background chosen to complement the product colors (sage green, dusty blue, warm grey, or terracotta), minimal geometric accent shapes or thin lines, Scandinavian-inspired clean design aesthetic, product centered with generous negative space around it.",
    tags: ["clean", "simple", "modern"],
    gradient: "linear-gradient(135deg, #f5f5f5 0%, #e8e8e8 50%, #d4d4d4 100%)",
  },
  {
    id: "vibrant",
    name: "Vibrant",
    description: "Bold gradients, energetic colors, dynamic",
    imagePath: "/styles/vibrant.svg",
    promptModifier:
      "Bold saturated gradient background with energetic complementary colors, product pops against the vivid backdrop, dynamic slight angle on the product, vibrant youthful energy, contemporary and eye-catching visual impact.",
    tags: ["colorful", "energetic", "bold"],
    gradient: "linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f7971e 100%)",
  },
  {
    id: "dramatic",
    name: "Dramatic",
    description: "Dark background, rim lighting, cinematic",
    imagePath: "/styles/dramatic.svg",
    promptModifier:
      "Dark or black background, dramatic rim lighting or edge lighting highlighting the product contours, cinematic atmosphere, premium luxury feel, subtle light flares or bokeh elements in the background, high contrast between light and shadow.",
    tags: ["dark", "moody", "contrast"],
    gradient: "linear-gradient(135deg, #0c0c0c 0%, #1a1a1a 50%, #2d1b4e 100%)",
  },
  {
    id: "action",
    name: "Action Sports",
    description: "Motion blur, energy particles, athletic",
    imagePath: "/styles/action.svg",
    promptModifier:
      "Sports context with motion blur trails behind or around the product, energy particles and dust or splash effects, dynamic directional lighting, gritty athletic energy, sense of speed and power, background hints at a padel court or gym terrain.",
    tags: ["athletic", "action", "dynamic"],
    gradient: "linear-gradient(135deg, #f97316 0%, #dc2626 50%, #7c2d12 100%)",
  },
  {
    id: "lifestyle",
    name: "Lifestyle",
    description: "Natural surfaces, warm tones, shallow DOF",
    imagePath: "/styles/lifestyle.svg",
    promptModifier:
      "Warm tones throughout the image, product placed on a natural surface like wood, concrete, or grass, soft natural lighting as if near a window or outdoors at golden hour, shallow depth of field with background blur, relaxed and aspirational mood.",
    tags: ["natural", "outdoor", "warm"],
    gradient: "linear-gradient(135deg, #f4e4ba 0%, #d4a853 50%, #8b6914 100%)",
  },
  {
    id: "custom",
    name: "Custom",
    description: "Upload your own style reference images",
    imagePath: "",
    promptModifier:
      "Match the visual style, color palette, composition, lighting, and mood of the provided reference images as closely as possible.",
    tags: ["custom"],
    gradient: "linear-gradient(135deg, #6366f1 0%, #8b5cf6 50%, #a78bfa 100%)",
    isCustom: true,
  },
];
