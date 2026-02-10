import type { ProductCategory } from "@/types/category";

export const PRODUCT_CATEGORIES: ProductCategory[] = [
  {
    id: "footwear",
    name: "Footwear",
    promptModifier:
      "Product is padel footwear. Place it grounded on a surface, shot from a 3/4 angle showing the full shoe profile.",
  },
  {
    id: "bags",
    name: "Bags",
    promptModifier:
      "Product is a padel bag. Show it at a slight angle to convey dimensionality and volume, it can rest on a surface or be placed in a scene.",
  },
  {
    id: "accessories",
    name: "Accessories",
    promptModifier:
      "Product is a padel accessory. Center it prominently in the frame, large enough to clearly see fine details.",
  },
  {
    id: "rackets",
    name: "Rackets",
    promptModifier:
      "Product is a padel racket. Use a dynamic angle; the racket may float or be angled dramatically in the composition.",
  },
];

export function getCategoryById(id: string): ProductCategory | undefined {
  return PRODUCT_CATEGORIES.find((c) => c.id === id);
}
