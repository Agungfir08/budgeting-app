export const AUTH_PREVIEW_METRICS = {
  monthLabel: "November net balance",
  netBalance: 12_450_000,
  categories: [
    {
      name: "Household needs",
      spent: 1_850_000,
      limit: 2_500_000,
      pct: 74,
      color: "#40A885",
    },
    {
      name: "Shopping",
      spent: 1_350_000,
      limit: 1_500_000,
      pct: 90,
      color: "#D48A29",
    },
  ],
} as const;
