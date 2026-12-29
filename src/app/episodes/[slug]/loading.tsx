export default function EpisodeDetailLoading() {
  return (
    <main className="min-h-screen bg-[#101010] text-[#F5F0E8] px-5 sm:px-8 py-16">
      <div className="max-w-4xl mx-auto space-y-8 animate-pulse">
        <div className="flex items-center justify-between">
          <div className="h-4 w-28 rounded bg-[#252525]" />
          <div className="h-9 w-32 rounded-full bg-[#181818]" />
        </div>
        <div className="space-y-4">
          <div className="h-3 w-32 rounded bg-[#252525]" />
          <div className="h-12 w-4/5 rounded bg-[#181818]" />
          <div className="h-5 w-2/3 rounded bg-[#252525]" />
        </div>
        <div className="h-36 w-full rounded-2xl bg-[#181818] border border-[#F5F0E8]/10" />
        <div className="h-48 w-full rounded-2xl bg-[#181818] border border-[#F5F0E8]/10" />
      </div>
    </main>
  );
}
