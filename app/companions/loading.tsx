export default function Loading() {
  return (
    <main className="min-h-screen bg-white p-4 sm:p-6">
      <div role="status" className="mx-auto w-full max-w-7xl">
        <span className="sr-only">Loading</span>
        <div className="h-10 w-64 animate-pulse rounded-lg bg-ink/10" />
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {["a", "b", "c", "d"].map((key) => (
            <div key={key} className="h-72 animate-pulse rounded-xl bg-ink/5" />
          ))}
        </div>
      </div>
    </main>
  )
}
