import type {
  BudgetCategory,
  BudgetRecord,
  BudgetStatus,
  CategorySpendingItem,
  Transaction,
  WeeklyCashflowPoint,
} from "@/types/finance";
import { resolveCategoryColor } from "@/constants/categories";

export function getBudgetStatus(spent: number, limit: number): BudgetStatus {
  if (spent > limit) return "over-budget";
  if (limit > 0 && (spent / limit) * 100 >= 80) return "near-limit";
  return "on-track";
}

export function buildBudgetColorMap(
  budgets: readonly Pick<BudgetRecord, "category" | "color">[]
): Map<string, string> {
  const map = new Map<string, string>();
  for (const item of budgets) {
    map.set(item.category.trim().toLowerCase(), item.color);
  }
  return map;
}

export function getFinancialSummary(
  allTransactions: readonly Transaction[],
  yearMonth: string
) {
  let totalAllIncome = 0;
  let totalAllExpenses = 0;
  let monthlyIncome = 0;
  let monthlyIncomeCount = 0;
  let monthlyExpenses = 0;
  let monthlyExpenseCount = 0;

  for (const tx of allTransactions) {
    const isCurrentMonth = tx.date.startsWith(yearMonth);
    if (tx.type === "income") {
      totalAllIncome += tx.amount;
      if (isCurrentMonth) {
        monthlyIncome += tx.amount;
        monthlyIncomeCount += 1;
      }
    } else {
      totalAllExpenses += tx.amount;
      if (isCurrentMonth) {
        monthlyExpenses += tx.amount;
        monthlyExpenseCount += 1;
      }
    }
  }

  const netBalance = totalAllIncome - totalAllExpenses;
  const spendingPct =
    monthlyIncome > 0
      ? Math.min(100, (monthlyExpenses / monthlyIncome) * 100)
      : monthlyExpenses > 0
        ? 100
        : 0;
  const savingsRate =
    monthlyIncome > 0
      ? Math.max(0, ((monthlyIncome - monthlyExpenses) / monthlyIncome) * 100)
      : 0;

  return {
    netBalance,
    totalIncome: monthlyIncome,
    incomeCount: monthlyIncomeCount,
    totalExpenses: monthlyExpenses,
    expenseCount: monthlyExpenseCount,
    spendingPct,
    savingsRate,
  };
}

export function getWeeklyCashflow(
  transactions: readonly Transaction[],
  yearMonth: string
): WeeklyCashflowPoint[] {
  const buckets = [
    { week: "Week 1", shortLabel: "Wk 1", income: 0, expenses: 0 },
    { week: "Week 2", shortLabel: "Wk 2", income: 0, expenses: 0 },
    { week: "Week 3", shortLabel: "Wk 3", income: 0, expenses: 0 },
    { week: "Week 4", shortLabel: "Wk 4", income: 0, expenses: 0 },
  ];

  for (const tx of transactions) {
    if (!tx.date.startsWith(yearMonth)) continue;
    const day = Number(tx.date.slice(8, 10));
    if (!Number.isFinite(day) || day < 1) continue;
    const idx = day <= 7 ? 0 : day <= 14 ? 1 : day <= 21 ? 2 : 3;
    if (tx.type === "income") {
      buckets[idx].income += tx.amount;
    } else {
      buckets[idx].expenses += tx.amount;
    }
  }

  let maxVal = 0;
  for (const bucket of buckets) {
    if (bucket.income > maxVal) maxVal = bucket.income;
    if (bucket.expenses > maxVal) maxVal = bucket.expenses;
  }

  return buckets.map((bucket) => ({
    ...bucket,
    incomePct:
      maxVal > 0 && bucket.income > 0
        ? Math.max(8, Math.round((bucket.income / maxVal) * 100))
        : 0,
    expensesPct:
      maxVal > 0 && bucket.expenses > 0
        ? Math.max(8, Math.round((bucket.expenses / maxVal) * 100))
        : 0,
  }));
}

export function enrichBudgetsWithSpent(
  budgets: readonly BudgetRecord[],
  transactions: readonly Transaction[],
  yearMonth: string
): BudgetCategory[] {
  const spentByCategory = new Map<string, number>();

  for (const tx of transactions) {
    if (tx.type !== "expense" || !tx.date.startsWith(yearMonth)) continue;
    const key = tx.category.trim().toLowerCase();
    spentByCategory.set(key, (spentByCategory.get(key) ?? 0) + tx.amount);
  }

  return budgets.map((budget) => ({
    ...budget,
    spent: spentByCategory.get(budget.category.trim().toLowerCase()) ?? 0,
  }));
}

export function getBudgetOverviewSummary(
  categories: readonly BudgetCategory[]
) {
  let totalBudgeted = 0;
  let totalSpent = 0;

  for (const item of categories) {
    totalBudgeted += item.limit;
    totalSpent += item.spent;
  }

  const remaining = totalBudgeted - totalSpent;
  const utilizationPct =
    totalBudgeted > 0 ? Math.min(100, (totalSpent / totalBudgeted) * 100) : 0;

  return {
    totalBudgeted,
    totalSpent,
    remaining,
    utilizationPct,
  };
}

export function getSpendingByCategory(
  transactions: readonly Transaction[],
  yearMonth: string,
  budgetColorMap: ReadonlyMap<string, string>,
  maxItems = 6
): CategorySpendingItem[] {
  const totalsByCategory = new Map<
    string,
    { label: string; amount: number }
  >();
  let totalExpenses = 0;

  for (const tx of transactions) {
    if (tx.type !== "expense" || !tx.date.startsWith(yearMonth)) continue;
    const key = tx.category.trim().toLowerCase();
    const existing = totalsByCategory.get(key);
    if (existing) {
      existing.amount += tx.amount;
    } else {
      totalsByCategory.set(key, { label: tx.category, amount: tx.amount });
    }
    totalExpenses += tx.amount;
  }

  if (totalExpenses <= 0) return [];

  const sorted = Array.from(totalsByCategory.values()).sort(
    (a, b) => b.amount - a.amount
  );

  const visible = sorted.slice(0, maxItems);
  const remainder = sorted.slice(maxItems);
  if (remainder.length > 0) {
    const otherAmount = remainder.reduce((sum, item) => sum + item.amount, 0);
    visible.push({ label: "Other", amount: otherAmount });
  }

  return visible.map((item) => ({
    category: item.label,
    amount: item.amount,
    percentage: Math.round((item.amount / totalExpenses) * 100),
    color: resolveCategoryColor(item.label, budgetColorMap),
  }));
}
