export default function Loading() {
  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 animate-pulse">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-7 space-y-4">
          <div className="h-7 w-56 rounded-full bg-[var(--surface)]/75 border border-[var(--border)]" />
          <div className="h-14 w-4/5 rounded-2xl bg-[var(--surface)]/80 border border-[var(--border)]" />
          <div className="h-20 w-full rounded-2xl bg-[var(--surface)]/70 border border-[var(--border)]" />
          <div className="flex gap-3">
            <div className="h-12 w-40 rounded-xl bg-[#2563EB]/40" />
            <div className="h-12 w-44 rounded-xl bg-[var(--surface)]/80" />
          </div>
        </div>
        <div className="lg:col-span-5 h-72 rounded-3xl bg-[var(--surface)]/80 border border-[var(--border)]" />
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-32 rounded-2xl bg-[var(--surface)]/75 border border-[var(--border)]"
          />
        ))}
      </div>
    </div>
  );
}
