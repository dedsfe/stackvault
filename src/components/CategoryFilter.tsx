"use client";

import { categories, type CategoryOption } from "@/lib/categories";
import { cn } from "@/lib/utils";

type CategoryFilterProps = {
  value: CategoryOption;
  onChange: (value: CategoryOption) => void;
};

export function CategoryFilter({ value, onChange }: CategoryFilterProps) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-1">
      {categories.map((category) => (
        <button
          key={category.value}
          type="button"
          onClick={() => onChange(category.value)}
          className={cn(
            "h-8 shrink-0 rounded-full border px-3 text-sm transition",
            value === category.value
              ? "border-[#ffc5ad] bg-[#fff0e8] text-[#1f1f1f]"
              : "border-[#d8d8cc] bg-transparent text-[#55554f] hover:border-[#b9b9aa] hover:bg-[#ffffff]",
          )}
        >
          {category.label}
        </button>
      ))}
    </div>
  );
}
