export default function EpisodesLoading() {
  return (
    <main className="min-h-screen bg-[#101010] text-[#F5F0E8] px-5 sm:px-8 py-16">
      <div className="max-w-6xl mx-auto space-y-10 animate-pulse">
        <div className="h-4 w-28 rounded bg-[#252525]" />
        <div className="space-y-3">
          <div className="h-3 w-36 rounded bg-[#252525]" />
          <div className="h-12 w-72 rounded bg-[#181818]" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[0, 1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="rounded-2xl bg-[#181818] border border-[#F5F0E8]/10 p-6 space-y-4"
            >
              <div className="aspect-video w-full rounded-xl bg-[#252525]" />
              <div className="h-3 w-24 rounded bg-[#252525]" />
              <div className="h-6 w-3/4 rounded bg-[#252525]" />
              <div className="h-4 w-full rounded bg-[#252525]" />
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
