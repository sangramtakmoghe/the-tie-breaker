export function AnalysisSkeleton() {
  return (
    <div className="mx-auto max-w-5xl px-5 py-10 md:px-10 md:py-12 animate-pulse">
      <div className="space-y-3">
        <div className="h-3.5 w-48 rounded bg-[#E2E6EC]" />
        <div className="h-9 w-3/4 max-w-xl rounded bg-[#E2E6EC]" />
        <div className="h-4 w-2/3 max-w-lg rounded bg-[#E2E6EC]" />
      </div>

      <p className="mt-6 text-sm text-[#4C5868]">
        Weighing pros and cons, building your comparison matrix, and mapping SWOT trade-offs…
      </p>

      <div className="mt-8 flex items-center gap-6 border-b border-[#E2E6EC] pb-3">
        <div className="h-4 w-24 rounded bg-[#E2E6EC]" />
        <div className="h-4 w-32 rounded bg-[#E2E6EC]" />
        <div className="h-4 w-28 rounded bg-[#E2E6EC]" />
        <div className="h-4 w-20 rounded bg-[#E2E6EC]" />
      </div>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        {[0, 1].map((col) => (
          <div
            key={col}
            className="rounded-xl border border-[#E2E6EC] bg-white p-6 space-y-5"
          >
            <div className="space-y-2 border-b border-[#E2E6EC] pb-4">
              <div className="h-5 w-40 rounded bg-[#E2E6EC]" />
              <div className="h-3.5 w-full rounded bg-[#F1F3F6]" />
            </div>
            <div className="space-y-3">
              {[0, 1, 2].map((row) => (
                <div key={row} className="space-y-1.5">
                  <div className="h-4 w-3/4 rounded bg-[#E2E6EC]" />
                  <div className="h-3 w-full rounded bg-[#F1F3F6]" />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
