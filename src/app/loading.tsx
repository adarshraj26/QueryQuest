export default function GlobalLoading() {
  return (
    <div
      className="min-h-screen w-full flex flex-col p-6 gap-6"
      style={{ backgroundColor: "var(--bg-main)" }}
    >
      {/* Top shimmer bar */}
      <div className="fixed top-0 left-0 right-0 h-[3px] z-[90] overflow-hidden">
        <div
          className="h-full w-1/2 animate-pulse rounded-full"
          style={{
            background:
              "linear-gradient(90deg, var(--accent-primary), var(--accent-secondary))",
          }}
        />
      </div>

      {/* Header skeleton */}
      <div className="max-w-7xl w-full mx-auto flex items-center justify-between gap-4">
        <div className="space-y-2">
          <div
            className="h-7 w-56 rounded-lg animate-pulse"
            style={{ backgroundColor: "var(--bg-card)" }}
          />
          <div
            className="h-4 w-80 max-w-full rounded-md animate-pulse opacity-70"
            style={{ backgroundColor: "var(--bg-card)" }}
          />
        </div>
        <div
          className="h-9 w-28 rounded-lg animate-pulse"
          style={{ backgroundColor: "var(--bg-card)" }}
        />
      </div>

      {/* Card grid skeleton */}
      <div className="max-w-7xl w-full mx-auto grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-24 rounded-2xl animate-pulse"
            style={{ backgroundColor: "var(--bg-card)" }}
          />
        ))}
      </div>

      {/* Main content skeleton */}
      <div className="max-w-7xl w-full mx-auto grid gap-5 lg:grid-cols-12">
        <div
          className="lg:col-span-8 h-80 rounded-2xl animate-pulse"
          style={{ backgroundColor: "var(--bg-card)" }}
        />
        <div
          className="lg:col-span-4 h-80 rounded-2xl animate-pulse"
          style={{ backgroundColor: "var(--bg-card)" }}
        />
      </div>
    </div>
  );
}
