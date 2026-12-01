"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@clerk/nextjs/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { formatSupabaseError } from "@/lib/data/finance";
import type {
  ActionResult,
  BudgetInput,
  BudgetRecord,
  Transaction,
  TransactionInput,
} from "@/types/finance";

const HEX_COLOR_REGEX = /^#[0-9A-Fa-f]{6}$/;
const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function revalidateFinanceRoutes() {
  revalidatePath("/home");
  revalidatePath("/activity");
  revalidatePath("/budgets");
}

function validateTransactionInput(
  input: TransactionInput
): { error: string } | { clean: TransactionInput } {
  const title = input.title.trim();
  const category = input.category.trim();
  const note = input.note.trim();
  const amount = Number(input.amount);
  const date = input.date.trim();

  if (!title || title.length > 120) {
    return { error: "Deskripsi transaksi wajib diisi (maksimal 120 karakter)." };
  }
  if (input.type !== "income" && input.type !== "expense") {
    return { error: "Tipe transaksi tidak valid." };
  }
  if (!category || category.length > 80) {
    return { error: "Kategori wajib dipilih (maksimal 80 karakter)." };
  }
  if (!Number.isFinite(amount) || amount <= 0) {
    return { error: "Nominal harus lebih besar dari Rp 0." };
  }
  if (!ISO_DATE_REGEX.test(date)) {
    return { error: "Format tanggal tidak valid (YYYY-MM-DD)." };
  }
  if (note.length > 300) {
    return { error: "Catatan maksimal 300 karakter." };
  }

  return {
    clean: {
      title,
      type: input.type,
      category,
      amount: Math.round(amount * 100) / 100,
      date,
      note,
    },
  };
}

function validateBudgetInput(
  input: BudgetInput
): { error: string } | { clean: BudgetInput } {
  const category = input.category.trim();
  const limit = Number(input.limit);
  const color = input.color.trim();

  if (!category || category.length > 80) {
    return { error: "Nama kategori wajib diisi (maksimal 80 karakter)." };
  }
  if (!Number.isFinite(limit) || limit <= 0) {
    return { error: "Batas anggaran bulanan harus lebih besar dari Rp 0." };
  }
  if (!HEX_COLOR_REGEX.test(color)) {
    return { error: "Warna aksen kategori tidak valid." };
  }

  return {
    clean: {
      category,
      limit: Math.round(limit * 100) / 100,
      color,
    },
  };
}

export async function createTransactionAction(
  input: TransactionInput
): Promise<ActionResult<Transaction>> {
  const { userId } = await auth.protect();

  const validation = validateTransactionInput(input);
  if ("error" in validation) {
    return { ok: false, error: validation.error };
  }

  try {
    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase
      .from("transactions")
      .insert({
        user_id: userId,
        title: validation.clean.title,
        type: validation.clean.type,
        category: validation.clean.category,
        amount: validation.clean.amount,
        date: validation.clean.date,
        note: validation.clean.note,
      })
      .select(
        "id, user_id, title, type, category, amount, date, note, created_at, updated_at"
      )
      .single();

    if (error || !data) {
      return {
        ok: false,
        error: formatSupabaseError(error ?? { message: "Gagal menyimpan transaksi." }),
      };
    }

    revalidateFinanceRoutes();

    return {
      ok: true,
      data: {
        id: data.id,
        userId: data.user_id,
        title: data.title,
        type: data.type,
        category: data.category,
        amount: Number(data.amount),
        date: data.date,
        note: data.note ?? "",
        createdAt: data.created_at,
        updatedAt: data.updated_at,
      },
    };
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat menyimpan transaksi.",
    };
  }
}

export async function updateTransactionAction(
  id: string,
  input: TransactionInput
): Promise<ActionResult<Transaction>> {
  const { userId } = await auth.protect();

  if (!id) {
    return { ok: false, error: "ID transaksi tidak valid." };
  }

  const validation = validateTransactionInput(input);
  if ("error" in validation) {
    return { ok: false, error: validation.error };
  }

  try {
    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase
      .from("transactions")
      .update({
        title: validation.clean.title,
        type: validation.clean.type,
        category: validation.clean.category,
        amount: validation.clean.amount,
        date: validation.clean.date,
        note: validation.clean.note,
      })
      .eq("id", id)
      .eq("user_id", userId)
      .select(
        "id, user_id, title, type, category, amount, date, note, created_at, updated_at"
      )
      .single();

    if (error || !data) {
      return {
        ok: false,
        error: formatSupabaseError(
          error ?? { message: "Transaksi tidak ditemukan atau gagal diperbarui." }
        ),
      };
    }

    revalidateFinanceRoutes();

    return {
      ok: true,
      data: {
        id: data.id,
        userId: data.user_id,
        title: data.title,
        type: data.type,
        category: data.category,
        amount: Number(data.amount),
        date: data.date,
        note: data.note ?? "",
        createdAt: data.created_at,
        updatedAt: data.updated_at,
      },
    };
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat memperbarui transaksi.",
    };
  }
}

export async function deleteTransactionAction(
  id: string
): Promise<ActionResult<{ id: string }>> {
  const { userId } = await auth.protect();

  if (!id) {
    return { ok: false, error: "ID transaksi tidak valid." };
  }

  try {
    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase
      .from("transactions")
      .delete()
      .eq("id", id)
      .eq("user_id", userId)
      .select("id")
      .single();

    if (error || !data) {
      return {
        ok: false,
        error: formatSupabaseError(
          error ?? { message: "Transaksi tidak ditemukan atau gagal dihapus." }
        ),
      };
    }

    revalidateFinanceRoutes();
    return { ok: true, data: { id: data.id } };
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat menghapus transaksi.",
    };
  }
}

export async function createBudgetAction(
  input: BudgetInput
): Promise<ActionResult<BudgetRecord>> {
  const { userId } = await auth.protect();

  const validation = validateBudgetInput(input);
  if ("error" in validation) {
    return { ok: false, error: validation.error };
  }

  try {
    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase
      .from("budgets")
      .insert({
        user_id: userId,
        category: validation.clean.category,
        monthly_limit: validation.clean.limit,
        color: validation.clean.color,
      })
      .select(
        "id, user_id, category, monthly_limit, color, created_at, updated_at"
      )
      .single();

    if (error || !data) {
      return {
        ok: false,
        error: formatSupabaseError(
          error ?? { message: "Gagal membuat budget kategori." }
        ),
      };
    }

    revalidateFinanceRoutes();

    return {
      ok: true,
      data: {
        id: data.id,
        userId: data.user_id,
        category: data.category,
        limit: Number(data.monthly_limit),
        color: data.color,
        createdAt: data.created_at,
        updatedAt: data.updated_at,
      },
    };
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat membuat budget.",
    };
  }
}

export async function updateBudgetAction(
  id: string,
  input: BudgetInput
): Promise<ActionResult<BudgetRecord>> {
  const { userId } = await auth.protect();

  if (!id) {
    return { ok: false, error: "ID budget tidak valid." };
  }

  const validation = validateBudgetInput(input);
  if ("error" in validation) {
    return { ok: false, error: validation.error };
  }

  try {
    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase
      .from("budgets")
      .update({
        category: validation.clean.category,
        monthly_limit: validation.clean.limit,
        color: validation.clean.color,
      })
      .eq("id", id)
      .eq("user_id", userId)
      .select(
        "id, user_id, category, monthly_limit, color, created_at, updated_at"
      )
      .single();

    if (error || !data) {
      return {
        ok: false,
        error: formatSupabaseError(
          error ?? { message: "Budget tidak ditemukan atau gagal diperbarui." }
        ),
      };
    }

    revalidateFinanceRoutes();

    return {
      ok: true,
      data: {
        id: data.id,
        userId: data.user_id,
        category: data.category,
        limit: Number(data.monthly_limit),
        color: data.color,
        createdAt: data.created_at,
        updatedAt: data.updated_at,
      },
    };
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat memperbarui budget.",
    };
  }
}

export async function deleteBudgetAction(
  id: string
): Promise<ActionResult<{ id: string }>> {
  const { userId } = await auth.protect();

  if (!id) {
    return { ok: false, error: "ID budget tidak valid." };
  }

  try {
    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase
      .from("budgets")
      .delete()
      .eq("id", id)
      .eq("user_id", userId)
      .select("id")
      .single();

    if (error || !data) {
      return {
        ok: false,
        error: formatSupabaseError(
          error ?? { message: "Budget tidak ditemukan atau gagal dihapus." }
        ),
      };
    }

    revalidateFinanceRoutes();
    return { ok: true, data: { id: data.id } };
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat menghapus budget.",
    };
  }
}
