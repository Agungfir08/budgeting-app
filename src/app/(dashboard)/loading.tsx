export default function DashboardLoading() {
  return (
    <div
      role="status"
      aria-label="Loading ledger…"
      className="space-y-6 animate-pulse"
    >
      <div className="flex items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="h-9 w-56 rounded-lg bg-border-subtle/70" />
          <div className="h-4 w-44 rounded-md bg-border-subtle/60" />
        </div>
        <div className="h-10 w-36 rounded-lg bg-border-subtle/70" />
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-6">
        <div className="h-64 rounded-2xl border border-border-subtle bg-surface lg:col-span-7" />
        <div className="h-64 rounded-2xl border border-border-subtle bg-surface lg:col-span-5" />
        <div className="h-72 rounded-2xl border border-border-subtle bg-surface lg:col-span-7" />
        <div className="h-72 rounded-2xl border border-border-subtle bg-surface lg:col-span-5" />
        <div className="h-64 rounded-2xl border border-border-subtle bg-surface lg:col-span-12" />
      </div>
    </div>
  );
}
