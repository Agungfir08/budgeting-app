import { cache } from "react";
import { auth } from "@clerk/nextjs/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { BudgetRecord, Transaction } from "@/types/finance";

interface TransactionRow {
  id: string;
  user_id: string;
  title: string;
  type: "income" | "expense";
  category: string;
  amount: string | number;
  date: string;
  note: string;
  created_at: string;
  updated_at: string;
}

interface BudgetRow {
  id: string;
  user_id: string;
  category: string;
  monthly_limit: string | number;
  color: string;
  created_at: string;
  updated_at: string;
}

export interface FinanceSnapshot {
  transactions: Transaction[];
  budgets: BudgetRecord[];
  error: string | null;
}

function mapTransactionRow(row: TransactionRow): Transaction {
  return {
    id: row.id,
    userId: row.user_id,
    title: row.title,
    type: row.type,
    category: row.category,
    amount: Number(row.amount),
    date: row.date,
    note: row.note ?? "",
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapBudgetRow(row: BudgetRow): BudgetRecord {
  return {
    id: row.id,
    userId: row.user_id,
    category: row.category,
    limit: Number(row.monthly_limit),
    color: row.color,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function formatSupabaseError(error: {
  code?: string;
  message?: string;
}): string {
  const message = error.message ?? "";
  const code = error.code ?? "";

  if (
    code === "PGRST301" ||
    /no suitable key|wrong key type|jwserror|jwt|invalid signature/i.test(
      message
    )
  ) {
    return "Autentikasi Clerk belum terhubung ke Supabase Third-Party Auth. Aktifkan integrasi Clerk di Supabase Dashboard (Authentication → Third-Party Auth) lalu muat ulang halaman.";
  }

  if (code === "42501" || /permission denied|row-level security/i.test(message)) {
    return "Akses ditolak oleh kebijakan Row Level Security (RLS) Supabase. Pastikan akun sudah login dengan sesi Clerk yang valid.";
  }

  if (code === "23505") {
    return "Kategori budget dengan nama tersebut sudah ada.";
  }

  return message || "Gagal terhubung ke database Supabase. Silakan coba lagi.";
}

export const getFinanceSnapshot = cache(async (): Promise<FinanceSnapshot> => {
  try {
    const { isAuthenticated } = await auth();
    if (!isAuthenticated) {
      return { transactions: [], budgets: [], error: null };
    }

    const supabase = await createServerSupabaseClient();

    const [txResult, budgetResult] = await Promise.all([
      supabase
        .from("transactions")
        .select(
          "id, user_id, title, type, category, amount, date, note, created_at, updated_at"
        )
        .order("date", { ascending: false })
        .order("created_at", { ascending: false }),
      supabase
        .from("budgets")
        .select(
          "id, user_id, category, monthly_limit, color, created_at, updated_at"
        )
        .order("created_at", { ascending: true }),
    ]);

    if (txResult.error) {
      return {
        transactions: [],
        budgets: [],
        error: formatSupabaseError(txResult.error),
      };
    }

    if (budgetResult.error) {
      return {
        transactions: ((txResult.data ?? []) as TransactionRow[]).map(
          mapTransactionRow
        ),
        budgets: [],
        error: formatSupabaseError(budgetResult.error),
      };
    }

    return {
      transactions: ((txResult.data ?? []) as TransactionRow[]).map(
        mapTransactionRow
      ),
      budgets: ((budgetResult.data ?? []) as BudgetRow[]).map(mapBudgetRow),
      error: null,
    };
  } catch (err) {
    return {
      transactions: [],
      budgets: [],
      error:
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat mengambil data dari Supabase.",
    };
  }
});
