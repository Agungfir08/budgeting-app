import { AUTH_PREVIEW_METRICS } from "@/constants/auth-preview";
import { formatCurrency } from "@/lib/format";
import { BrandMark } from "@/components/layout/brand-mark";

export function AuthBrandPanel() {
  return (
    <section
      aria-label="Brim overview"
      className="flex flex-col justify-between bg-ink px-5 py-6 text-[#F2F5F3] md:px-10 md:py-9 lg:px-12 lg:py-14"
    >
      <div>
        <BrandMark
          tone="light"
          size="md"
          className="text-[22px] lg:text-[26px]"
        />

        <h1 className="mt-4 mb-2 max-w-[22ch] font-serif text-[26px] font-normal leading-[1.15] tracking-[-0.02em] text-balance md:mt-5 md:mb-2.5 md:text-[34px] lg:mt-10 lg:mb-4 lg:max-w-[15ch] lg:text-[42px]">
          Know what is safe to spend before the month ends.
        </h1>

        <p className="max-w-[46ch] text-[13px] leading-relaxed text-[#A9B8B2] md:text-[14px] lg:mb-10 lg:max-w-[38ch] lg:text-[15px]">
          Track income, log everyday expenses, and set clear monthly category
          budgets in one calm ledger.
        </p>

        <div className="hidden max-w-[400px] rounded-xl border border-white/12 bg-white/5 p-6 lg:block">
          <div className="mb-1.5 text-[13px] text-[#A9B8B2]">
            {AUTH_PREVIEW_METRICS.monthLabel}
          </div>
          <div className="mb-5 font-serif text-[32px] font-normal leading-tight text-white tabular-nums">
            {formatCurrency(AUTH_PREVIEW_METRICS.netBalance)}
          </div>

          <div className="space-y-4">
            {AUTH_PREVIEW_METRICS.categories.map((category) => (
              <div key={category.name}>
                <div className="mb-2 flex items-center justify-between gap-2 text-[12.5px] text-[#D2DDD8]">
                  <span>{category.name}</span>
                  <span className="tabular-nums">
                    {formatCurrency(category.spent)} /{" "}
                    {formatCurrency(category.limit)}
                  </span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-white/12">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${category.pct}%`,
                      backgroundColor: category.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <p className="mt-8 hidden text-[13px] text-[#7E9089] lg:block">
        Designed for clarity across desktop and mobile.
      </p>
    </section>
  );
}
