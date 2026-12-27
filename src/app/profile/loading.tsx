export default function ProfileLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading profile"
      className="relative min-h-screen overflow-x-hidden pb-16"
    >
      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-6 sm:space-y-8 animate-pulse">
        {/* Hero Profile Skeleton */}
        <div className="rounded-2xl bg-[var(--surface)] border border-[#CBD5E1] dark:border-[var(--border)] p-5 sm:p-7 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-2xl bg-[var(--surface-subtle)] shrink-0" />
              <div className="space-y-2">
                <div className="h-6 w-48 rounded-lg bg-[var(--surface-subtle)]" />
                <div className="h-4 w-56 rounded-lg bg-[var(--surface-subtle)]" />
              </div>
            </div>
            <div className="h-9 w-28 rounded-xl bg-[var(--surface-subtle)]" />
          </div>
          <div className="h-24 w-full rounded-xl bg-[var(--surface-subtle)]" />
        </div>

        {/* 3-Card Stat Strip Skeleton */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-28 rounded-2xl bg-[var(--surface)] border border-[#CBD5E1] dark:border-[var(--border)] p-5 space-y-3"
            >
              <div className="h-4 w-24 rounded bg-[var(--surface-subtle)]" />
              <div className="h-8 w-20 rounded bg-[var(--surface-subtle)]" />
            </div>
          ))}
        </div>

        {/* Leveling Roadmap Skeleton */}
        <div className="rounded-2xl bg-[var(--surface)] border border-[#CBD5E1] dark:border-[var(--border)] p-5 sm:p-6 space-y-4">
          <div className="h-6 w-44 rounded bg-[var(--surface-subtle)]" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 sm:gap-3">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="h-24 rounded-xl bg-[var(--surface-subtle)]"
              />
            ))}
          </div>
        </div>

        {/* Trophies Skeleton */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-3.5">
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="h-44 rounded-2xl bg-[var(--surface)] border border-[#CBD5E1] dark:border-[var(--border)] p-4"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
