"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { CategoryFilter } from "@/lib/types";

const STORAGE_KEY = "offerly.category.v1";

type CategoryContextValue = {
  category: CategoryFilter;
  setCategory: (category: CategoryFilter) => void;
};

const CategoryContext = createContext<CategoryContextValue | null>(null);

export function CategoryProvider({ children }: { children: ReactNode }) {
  const [category, setCategoryState] = useState<CategoryFilter>("all");

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored === "all" || stored === "on_campus" || stored === "off_campus") {
        setCategoryState(stored);
      }
    } catch {
      // ignore
    }
  }, []);

  const setCategory = useCallback((next: CategoryFilter) => {
    setCategoryState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // ignore
    }
  }, []);

  const value = useMemo(() => ({ category, setCategory }), [category, setCategory]);

  return <CategoryContext.Provider value={value}>{children}</CategoryContext.Provider>;
}

export function useCategory() {
  const context = useContext(CategoryContext);
  if (!context) throw new Error("useCategory must be used inside CategoryProvider");
  return context;
}
