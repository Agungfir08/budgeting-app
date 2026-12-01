import type { CategoryAccentOption } from "@/types/finance";

export const CATEGORY_ACCENTS: readonly CategoryAccentOption[] = [
  { label: "Emerald", value: "#1B6B52" },
  { label: "Slate Blue", value: "#2F6F8F" },
  { label: "Warm Umber", value: "#8C5A3C" },
  { label: "Muted Plum", value: "#7B5288" },
  { label: "Ochre", value: "#D48A29" },
] as const;

export const INCOME_CATEGORIES: readonly string[] = [
  "Salary",
  "Freelance",
  "Dividends",
  "Bonus",
  "Other income",
] as const;

export const DEFAULT_EXPENSE_CATEGORIES: readonly string[] = [
  "Household needs",
  "Groceries",
  "Shopping",
  "Dining out",
  "Transport",
  "Healthcare",
  "Subscriptions",
  "Other expense",
] as const;

export const DEFAULT_CATEGORY_COLORS: Record<string, string> = {
  "household needs": "#1B6B52",
  shopping: "#8C5A3C",
  groceries: "#2F6F8F",
  "dining out": "#7B5288",
  transport: "#53635E",
  healthcare: "#2F6F8F",
  subscriptions: "#D48A29",
  salary: "#1B6B52",
  freelance: "#1B6B52",
  dividends: "#1B6B52",
  bonus: "#1B6B52",
  "other income": "#1B6B52",
};

export function resolveCategoryColor(
  category: string,
  budgetColorMap?: ReadonlyMap<string, string>
): string {
  const key = category.trim().toLowerCase();
  const fromBudget = budgetColorMap?.get(key);
  if (fromBudget) return fromBudget;
  return DEFAULT_CATEGORY_COLORS[key] ?? "#53635E";
}
