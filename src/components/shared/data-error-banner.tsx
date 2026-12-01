"use client";

import { useRouter } from "next/navigation";
import { AlertCircle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

export interface DataErrorBannerProps {
  message: string;
}

export function DataErrorBanner({ message }: DataErrorBannerProps) {
  const router = useRouter();

  return (
    <div
      role="alert"
      aria-live="polite"
      className="mb-5 flex flex-col gap-3 rounded-xl border border-crimson/25 bg-crimson-soft px-4 py-3.5 text-crimson sm:flex-row sm:items-center sm:justify-between sm:px-5"
    >
      <div className="flex items-start gap-3">
        <AlertCircle
          aria-hidden="true"
          className="mt-0.5 h-5 w-5 shrink-0 text-crimson"
        />
        <div className="min-w-0 text-[13px] leading-relaxed sm:text-[14px]">
          <p className="font-semibold">Gagal memuat data keuangan</p>
          <p className="mt-0.5 text-crimson/90">{message}</p>
        </div>
      </div>

      <Button
        variant="secondary"
        onClick={() => router.refresh()}
        className="shrink-0 border-crimson/30 bg-surface text-crimson hover:bg-surface/80"
      >
        <RefreshCw aria-hidden="true" className="h-3.5 w-3.5" />
        <span>Muat ulang</span>
      </Button>
    </div>
  );
}
