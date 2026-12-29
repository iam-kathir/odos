export default function StoryDetailLoading() {
  return (
    <main className="min-h-screen bg-[#101010] text-[#F5F0E8] px-5 sm:px-8 py-16">
      <div className="max-w-3xl mx-auto space-y-8 animate-pulse">
        <div className="h-4 w-28 rounded bg-[#252525]" />
        <div className="space-y-4">
          <div className="h-3 w-36 rounded bg-[#252525]" />
          <div className="h-12 w-5/6 rounded bg-[#181818]" />
          <div className="h-5 w-3/4 rounded bg-[#252525]" />
        </div>
        <div className="aspect-video w-full rounded-2xl bg-[#181818] border border-[#F5F0E8]/10" />
        <div className="space-y-3">
          <div className="h-4 w-full rounded bg-[#252525]" />
          <div className="h-4 w-11/12 rounded bg-[#252525]" />
          <div className="h-4 w-4/5 rounded bg-[#252525]" />
        </div>
      </div>
    </main>
  );
}
