export default function Loading() {
  return (
    <main className="relative min-h-screen overflow-clip bg-gradient-to-br from-indigo-50 via-slate-50 to-violet-50 px-4 py-5 sm:px-6 sm:py-7 lg:px-8">
      <div className="mx-auto w-full max-w-7xl animate-pulse space-y-6">
        <div className="h-16 rounded-2xl bg-white/80 shadow-sm" />

        <div className="space-y-2">
          <div className="h-6 w-32 rounded-full bg-indigo-100/80" />
          <div className="h-9 w-72 rounded-xl bg-slate-200/80" />
          <div className="h-4 w-96 max-w-full rounded-lg bg-slate-200/60" />
        </div>

        <div className="h-32 rounded-2xl bg-white/80 shadow-sm" />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((item) => (
            <div key={item} className="h-36 rounded-2xl bg-white/80 shadow-sm" />
          ))}
        </div>

        <div className="h-96 rounded-2xl bg-white/80 shadow-sm" />
      </div>
    </main>
  );
}
