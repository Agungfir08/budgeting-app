const idrCurrencyFormatter = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

const idrCompactDecimalFormatter = new Intl.NumberFormat("id-ID", {
  minimumFractionDigits: 0,
  maximumFractionDigits: 1,
});

const percentOneDecimalFormatter = new Intl.NumberFormat("id-ID", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

const percentWholeFormatter = new Intl.NumberFormat("id-ID", {
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

export function formatCurrency(amount: number): string {
  const safeAmount = Number.isFinite(amount) ? Math.abs(amount) : 0;
  return idrCurrencyFormatter.format(Math.round(safeAmount));
}

export function formatSignedCurrency(
  amount: number,
  mode: "income" | "expense" | "net" = "net"
): string {
  const formatted = formatCurrency(amount);
  if (mode === "income") return `+${formatted}`;
  if (mode === "expense") return `-${formatted}`;
  return amount < 0 ? `-${formatted}` : formatted;
}

export function formatCompactCurrency(amount: number): string {
  const abs = Number.isFinite(amount) ? Math.abs(amount) : 0;
  if (abs >= 1_000_000_000) {
    return `Rp ${idrCompactDecimalFormatter.format(abs / 1_000_000_000)} M`;
  }
  if (abs >= 1_000_000) {
    return `Rp ${idrCompactDecimalFormatter.format(abs / 1_000_000)} jt`;
  }
  if (abs >= 100_000) {
    return `Rp ${idrCompactDecimalFormatter.format(abs / 1_000)} rb`;
  }
  return formatCurrency(abs);
}

export function formatPercent(value: number, decimals: 0 | 1 = 1): string {
  const safe = Number.isFinite(value) ? value : 0;
  const formatter =
    decimals === 0 ? percentWholeFormatter : percentOneDecimalFormatter;
  return `${formatter.format(safe)}%`;
}

export function formatShortDate(isoDate: string): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  if (!year || !month || !day) return isoDate;
  const date = new Date(Date.UTC(year, month - 1, day));
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).format(date);
}

export function formatMonthYear(yearMonth: string): string {
  const [year, month] = yearMonth.split("-").map(Number);
  if (!year || !month) return yearMonth;
  const date = new Date(Date.UTC(year, month - 1, 1));
  return new Intl.DateTimeFormat("id-ID", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function getCurrentYearMonth(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

export function getTodayIsoDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
