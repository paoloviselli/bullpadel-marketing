import type { StyleReference } from "@/types/styles";
import type { ProductCategory } from "@/types/category";

const SUFFIX =
  "The product must be rendered photorealistically and must look exactly as it appears in the provided product images — same shape, colors, materials, branding, and proportions. No alterations, modifications, or artistic reinterpretations of the product are allowed. No text, no logos, no watermarks in the background.";

export function buildPrompt(params: {
  style: StyleReference | null;
  category: ProductCategory | null;
  userPrompt: string;
}): string {
  const parts: string[] = [];

  if (params.style) {
    parts.push(params.style.promptModifier);
  }

  if (params.category) {
    parts.push(params.category.promptModifier);
  }

  if (params.userPrompt.trim()) {
    parts.push(params.userPrompt.trim());
  }

  parts.push(SUFFIX);
  return parts.join(" ");
}

const SUGGEST_TEMPLATES: Record<string, Record<string, string>> = {
  editorial: {
    footwear:
      "Premium padel shoe on clean white surface, studio lighting, e-commerce hero shot",
    bags: "Padel bag centered on white backdrop, crisp studio lighting, editorial product shot",
    accessories:
      "Padel accessories arranged on white surface, soft shadows, magazine-quality detail",
    rackets:
      "Padel racket on white background, dramatic studio lighting, editorial angles",
  },
  minimalist: {
    footwear:
      "Padel shoe on sage green background, minimal composition, clean Scandinavian aesthetic",
    bags: "Padel bag on dusty blue surface, geometric accents, minimal elegant layout",
    accessories:
      "Padel accessories on warm grey background, centered, negative space, minimal design",
    rackets:
      "Padel racket on terracotta background, simple composition, Scandinavian style",
  },
  vibrant: {
    footwear:
      "Padel shoe against bold gradient backdrop, saturated colors, energetic pop art feel",
    bags: "Padel bag with vivid neon gradient background, dynamic angle, bold energy",
    accessories:
      "Padel accessories on vibrant color-blocked background, punchy saturated tones",
    rackets:
      "Padel racket against electric gradient, bold colors, dynamic energetic composition",
  },
  dramatic: {
    footwear:
      "Premium padel shoe on dark surface with dramatic rim lighting, cinematic atmosphere, high contrast",
    bags: "Padel bag emerging from darkness, dramatic edge lighting, moody premium feel",
    accessories:
      "Padel accessories lit by single spotlight on black, deep shadows, luxury feel",
    rackets:
      "Padel racket with dramatic backlighting on dark background, cinematic bokeh, premium",
  },
  action: {
    footwear:
      "Padel shoe with motion blur trails, dust particles, dynamic court energy, athletic power",
    bags: "Padel bag with speed lines, energy particles, gritty sports atmosphere",
    accessories:
      "Padel accessories with motion effects, dust splash, dynamic athletic energy",
    rackets:
      "Padel racket mid-swing with motion blur, energy particles, explosive court action",
  },
  lifestyle: {
    footwear:
      "Padel shoe on wooden surface, warm golden hour light, shallow depth of field, relaxed",
    bags: "Padel bag on concrete surface outdoors, soft natural light, lifestyle aspirational",
    accessories:
      "Padel accessories on grass, warm tones, natural lighting, relaxed outdoor feel",
    rackets:
      "Padel racket leaning on bench, warm sunlight, shallow DOF, Mediterranean lifestyle",
  },
};

export function suggestPrompt(params: {
  styleName: string;
  categoryName: string;
}): string {
  const styleKey = params.styleName.toLowerCase().replace(/\s+/g, "");
  // Normalize "Action Sports" -> "action"
  const normalizedStyleKey =
    styleKey === "actionsports" ? "action" : styleKey;
  const catKey = params.categoryName.toLowerCase();

  return (
    SUGGEST_TEMPLATES[normalizedStyleKey]?.[catKey] ||
    `Professional ${params.categoryName.toLowerCase()} product photography in ${params.styleName} style`
  );
}
