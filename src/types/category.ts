export type ProductCategoryId = "footwear" | "bags" | "accessories" | "rackets";

export interface ProductCategory {
  id: ProductCategoryId;
  name: string;
  promptModifier: string;
}
