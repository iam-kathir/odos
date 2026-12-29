import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Clock, Mic, Video } from "lucide-react";
import { getPublishedEpisodes } from "@/lib/data/publicQueries";
import type { VideoStatus } from "@/lib/supabase/database.types";

export const revalidate = 60;

export const metadata = {
  title: "Episodes",
  description:
    "Published episodes from One Day One Startup (ODOS), EDC, Coimbatore Institute of Technology.",
  alternates: {
    canonical: "/episodes",
  },
};

function formatDuration(seconds: number | null): string | null {
  if (!seconds || seconds <= 0) return null;
  const mins = Math.floor(seconds / 60);
  const hrs = Math.floor(mins / 60);
  const remMins = mins % 60;
  if (hrs > 0) {
    return `${hrs}h ${String(remMins).padStart(2, "0")}m`;
  }
  if (mins > 0) {
    return `${mins} min`;
  }
  return `${seconds} sec`;
}

function getVideoBadge(state: VideoStatus): {
  label: string;
  className: string;
} {
  switch (state) {
    case "released":
      return {
        label: "Video Released",
        className: "bg-[#F47735] text-[#101010] border-[#F47735]",
      };
    case "pending":
      return {
        label: "Video Pending",
        className: "bg-[#252525] text-[#FF9B62] border-[#F47735]/35",
      };
    case "unpublished":
    default:
      return {
        label: "Video Unpublished",
        className: "bg-[#101010] text-[#A5A19A] border-[#F5F0E8]/15",
      };
  }
}

export default async function EpisodesPage() {
  const episodes = await getPublishedEpisodes();

  return (
    <main className="min-h-screen bg-[#101010] text-[#F5F0E8] px-5 sm:px-8 py-16">
      <div className="max-w-6xl mx-auto space-y-10">
        <div className="flex items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-mono-tech uppercase tracking-widest text-[#A5A19A] hover:text-[#F47735] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to ODOS
          </Link>
          <Link
            href="/register"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#F47735] hover:bg-[#FF9B62] text-[#101010] font-semibold text-xs tracking-wide transition-colors"
          >
            Apply as Guest <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="space-y-3 border-b border-[#F5F0E8]/10 pb-8">
          <p className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[#F47735]">
            Archive // Episodes
          </p>
          <h1 className="font-display text-4xl sm:text-6xl font-bold tracking-tight">
            Released Episodes
          </h1>
          <p className="text-sm sm:text-base text-[#A5A19A] max-w-2xl">
            Every published conversation with CIT student founders — audio
            playback, structured takeaways, chapter markers, and linked startup
            stories.
          </p>
        </div>

        {episodes.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {episodes.map((ep) => {
              const duration = formatDuration(ep.duration_seconds);
              const badge = getVideoBadge(ep.video_state);
              const guestLabel = ep.guest
                ? [ep.guest.full_name, ep.guest.startup_name]
                    .filter(Boolean)
                    .join(" · ")
                : null;

              return (
                <Link
                  key={ep.id}
                  href={`/episodes/${ep.slug}`}
                  className="group rounded-2xl bg-[#181818] border border-[#F5F0E8]/10 hover:border-[#F47735]/60 overflow-hidden flex flex-col transition-colors"
                >
                  {ep.thumbnail_url && (
                    <div className="aspect-video w-full overflow-hidden bg-[#101010] border-b border-[#F5F0E8]/10">
                      <img
                        src={ep.thumbnail_url}
                        alt={ep.title}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                      />
                    </div>
                  )}

                  <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono-tech text-xs text-[#F47735] tracking-widest">
                          EP. {String(ep.episode_number).padStart(3, "0")}
                        </span>

                        <div className="flex items-center gap-2">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border font-mono-tech text-[10px] uppercase tracking-wider font-medium ${badge.className}`}
                          >
                            <Video className="w-3 h-3" />
                            {badge.label}
                          </span>
                          <ArrowUpRight className="w-4 h-4 text-[#A5A19A] group-hover:text-[#F47735] transition-colors" />
                        </div>
                      </div>

                      <h2 className="font-display text-2xl font-bold tracking-tight group-hover:text-[#FF9B62] transition-colors">
                        {ep.title}
                      </h2>

                      {guestLabel && (
                        <p className="inline-flex items-center gap-1.5 font-mono-tech text-xs text-[#F5F0E8]/85">
                          <Mic className="w-3.5 h-3.5 text-[#F47735]" />
                          {guestLabel}
                        </p>
                      )}

                      {ep.summary && (
                        <p className="text-sm text-[#A5A19A] line-clamp-3 leading-relaxed">
                          {ep.summary}
                        </p>
                      )}
                    </div>

                    <div className="pt-3 border-t border-[#F5F0E8]/10 flex items-center justify-between gap-3 font-mono-tech text-xs text-[#A5A19A]">
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-[#F47735]" />
                        {duration ?? "Duration TBA"}
                      </span>
                      <span className="text-[#F47735] group-hover:translate-x-0.5 transition-transform">
                        Listen &amp; Read →
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="rounded-2xl bg-[#181818] border border-[#F5F0E8]/10 p-8 sm:p-12 space-y-4">
            <p className="font-mono-tech text-xs text-[#F47735] uppercase tracking-widest">
              Season 01 // In Production
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold">
              No episodes published yet.
            </h2>
            <p className="text-sm text-[#A5A19A] max-w-xl leading-relaxed">
              Once interviews are recorded and marked{" "}
              <code className="font-mono-tech text-[#F5F0E8]">published</code>{" "}
              in the admin dashboard, they will appear here with full audio
              controls, takeaways, and linked startup stories.
            </p>
            <div className="pt-2">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#F47735] hover:bg-[#FF9B62] text-[#101010] font-semibold text-sm transition-colors min-h-[44px]"
              >
                Apply as a Guest <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
