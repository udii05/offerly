"use client";

import { Segmented } from "@/components/ui";
import { useCategory } from "@/components/category-provider";
import type { CategoryFilter } from "@/lib/types";

export function CategorySwitcher({
  counts,
  size = "md",
  className,
}: {
  counts?: { all: number; on_campus: number; off_campus: number };
  size?: "sm" | "md";
  className?: string;
}) {
  const { category, setCategory } = useCategory();

  return (
    <Segmented<CategoryFilter>
      value={category}
      onChange={setCategory}
      size={size}
      className={className}
      options={[
        {
          value: "all",
          label: "All",
          count: counts?.all,
        },
        {
          value: "on_campus",
          label: "On-campus",
          dot: "var(--blue)",
          count: counts?.on_campus,
        },
        {
          value: "off_campus",
          label: "Off-campus",
          dot: "var(--violet)",
          count: counts?.off_campus,
        },
      ]}
    />
  );
}
