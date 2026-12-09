import { ALL_CATEGORIES } from '../constants/categories';
import type { Category } from '../types';

/** Rótulo para exibir: o texto livre quando a categoria é "Outros" e foi especificada. */
export function categoryLabel(category: Category, other: string | null): string {
  if (category === 'outros' && other) return other;
  return ALL_CATEGORIES.find((c) => c.value === category)?.label ?? category;
}
