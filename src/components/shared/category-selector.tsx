"use client";

import { cn } from "@/lib/utils";
import { PRODUCT_CATEGORIES } from "@/lib/categories";
import type { ProductCategoryId } from "@/types/category";
import { Footprints, ShoppingBag, Watch, Swords } from "lucide-react";

interface CategorySelectorProps {
  selected: ProductCategoryId | null;
  onSelect: (id: ProductCategoryId) => void;
  className?: string;
}

const CATEGORY_ICONS: Record<ProductCategoryId, React.ElementType> = {
  footwear: Footprints,
  bags: ShoppingBag,
  accessories: Watch,
  rackets: Swords,
};

export function CategorySelector({
  selected,
  onSelect,
  className,
}: CategorySelectorProps) {
  return (
    <div className={cn("flex gap-2 flex-wrap", className)}>
      {PRODUCT_CATEGORIES.map((cat) => {
        const Icon = CATEGORY_ICONS[cat.id];
        const isSelected = selected === cat.id;
        return (
          <button
            key={cat.id}
            onClick={() => onSelect(cat.id)}
            className={cn(
              "flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-all border",
              isSelected
                ? "border-[#1a1a1a]/30 bg-[#1a1a1a]/8 text-[#1a1a1a]"
                : "border-transparent bg-black/[0.03] text-[#888] hover:bg-black/[0.06] hover:text-[#1a1a1a]"
            )}
          >
            <Icon className="w-3.5 h-3.5" />
            {cat.name}
          </button>
        );
      })}
    </div>
  );
}
