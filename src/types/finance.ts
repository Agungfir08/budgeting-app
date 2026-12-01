export type TransactionType = "income" | "expense";

export interface Transaction {
  id: string;
  userId: string;
  title: string;
  type: TransactionType;
  category: string;
  amount: number;
  date: string;
  note: string;
  createdAt: string;
  updatedAt: string;
}

export interface TransactionInput {
  title: string;
  type: TransactionType;
  category: string;
  amount: number;
  date: string;
  note: string;
}

export interface BudgetRecord {
  id: string;
  userId: string;
  category: string;
  limit: number;
  color: string;
  createdAt: string;
  updatedAt: string;
}

export interface BudgetCategory extends BudgetRecord {
  spent: number;
}

export interface BudgetInput {
  category: string;
  limit: number;
  color: string;
}

export type BudgetStatus = "on-track" | "near-limit" | "over-budget";

export interface WeeklyCashflowPoint {
  week: string;
  shortLabel: string;
  income: number;
  expenses: number;
  incomePct: number;
  expensesPct: number;
}

export interface CategorySpendingItem {
  category: string;
  amount: number;
  percentage: number;
  color: string;
}

export interface CategoryAccentOption {
  label: string;
  value: string;
}

export type ActionResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };
