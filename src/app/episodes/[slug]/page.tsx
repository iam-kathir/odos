import { ViewTransition } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  Clock,
  ExternalLink,
  Instagram,
  ListOrdered,
  Sparkles,
  User,
  Video,
  Youtube,
} from "lucide-react";
import { getPublishedEpisodeBySlug } from "@/lib/data/publicQueries";
import { AudioPlayerDock } from "@/components/AudioPlayerDock";
import { CopyShareButton } from "@/motion/CopyShareButton";
import { ODOS_SITE } from "@/data/odos";

interface PageProps {
  params: Promise<{ slug: string }>;
}

function getSiteBaseUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(
    /\/$/,
    ""
  );
}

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

function isSafeHttpUrl(url: string | null): url is string {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export const revalidate = 60;

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const episode = await getPublishedEpisodeBySlug(slug);

  if (!episode) {
    return {
      title: "Episode Not Found",
    };
  }

  const epLabel = `EP. ${String(episode.episode_number).padStart(3, "0")}`;
  const guestSuffix = episode.guest
    ? ` — ${episode.guest.full_name}${episode.guest.startup_name ? ` (${episode.guest.startup_name})` : ""}`
    : "";
  const description =
    episode.summary ||
    `${epLabel}${guestSuffix} on One Day One Startup (ODOS), EDC, CIT.`;

  return {
    title: `${epLabel}: ${episode.title}`,
    description,
    alternates: {
      canonical: `/episodes/${episode.slug}`,
    },
    openGraph: {
      title: `${epLabel}: ${episode.title}`,
      description,
      type: "article",
      publishedTime: episode.published_at ?? undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: `${epLabel}: ${episode.title}`,
      description,
    },
  };
}

export default async function EpisodeDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const episode = await getPublishedEpisodeBySlug(slug);

  if (!episode) {
    notFound();
  }

  const baseUrl = getSiteBaseUrl();
  const shareUrl = `${baseUrl}/episodes/${episode.slug}`;
  const durationLabel = formatDuration(episode.duration_seconds);
  const takeaways = Array.isArray(episode.key_takeaways)
    ? episode.key_takeaways.filter((item) => item.trim().length > 0)
    : [];
  const chapters = Array.isArray(episode.chapters)
    ? episode.chapters.filter((ch) => ch && ch.title)
    : [];
  const hasSafeEmbed = isSafeHttpUrl(episode.embed_url);
  const hasSafeYoutube = isSafeHttpUrl(episode.youtube_url);
  const hasSafeInstagram = isSafeHttpUrl(episode.instagram_url);
  const showReleasedVideoLinks =
    episode.video_state === "released" && (hasSafeYoutube || hasSafeInstagram);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "PodcastEpisode",
    name: episode.title,
    episodeNumber: episode.episode_number,
    description: episode.summary ?? undefined,
    datePublished: episode.published_at ?? undefined,
    url: shareUrl,
    timeRequired: episode.duration_seconds
      ? `PT${episode.duration_seconds}S`
      : undefined,
    associatedMedia: episode.audio_url
      ? {
          "@type": "MediaObject",
          contentUrl: episode.audio_url,
        }
      : undefined,
    partOfSeries: {
      "@type": "PodcastSeries",
      name: `${ODOS_SITE.fullTitle} (${ODOS_SITE.brand})`,
      url: baseUrl,
    },
  };

  return (
    <main className="min-h-screen bg-[#101010] text-[#F5F0E8] px-5 sm:px-8 py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <div className="max-w-4xl mx-auto space-y-10">
        {/* Top Navigation */}
        <div className="flex items-center justify-between gap-4">
          <Link
            href="/episodes"
            className="inline-flex items-center gap-2 text-xs font-mono-tech uppercase tracking-widest text-[#A5A19A] hover:text-[#F47735] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> All Episodes
          </Link>
          <CopyShareButton value={shareUrl} label="Share Episode" />
        </div>

        {/* Episode Header */}
        <header className="space-y-4 border-b border-[#F5F0E8]/10 pb-8">
          <div className="flex flex-wrap items-center gap-3 font-mono-tech text-xs">
            <span className="px-3 py-1 rounded-full bg-[#F47735] text-[#101010] font-semibold tracking-widest">
              EP. {String(episode.episode_number).padStart(3, "0")}
            </span>
            {durationLabel && (
              <span className="inline-flex items-center gap-1.5 text-[#A5A19A]">
                <Clock className="w-3.5 h-3.5 text-[#F47735]" />
                {durationLabel}
              </span>
            )}
            {episode.published_at && (
              <span className="text-[#A5A19A]">
                {new Date(episode.published_at).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </span>
            )}
            <span className="px-2.5 py-1 rounded-full border border-[#F5F0E8]/15 text-[#A5A19A] uppercase tracking-wider text-[10px]">
              Video: {episode.video_state}
            </span>
          </div>

          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight leading-[1.06]">
            {episode.title}
          </h1>

          {episode.summary && (
            <p className="text-base sm:text-lg text-[#A5A19A] leading-relaxed">
              {episode.summary}
            </p>
          )}
        </header>

        {/* Thumbnail */}
        {episode.thumbnail_url && (
          <div className="aspect-video w-full rounded-2xl overflow-hidden bg-[#181818] border border-[#F5F0E8]/10">
            <img
              src={episode.thumbnail_url}
              alt={episode.title}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        {/* Audio & Embed Playback */}
        <section className="space-y-4" aria-label="Episode playback">
          {episode.audio_url ? (
            <AudioPlayerDock
              audioUrl={episode.audio_url}
              title={episode.title}
              slug={episode.slug}
              episodeNumber={episode.episode_number}
              guestName={episode.guest?.full_name ?? null}
            />
          ) : null}

          {hasSafeEmbed ? (
            <div className="rounded-2xl bg-[#181818] border border-[#F5F0E8]/10 overflow-hidden">
              <div className="aspect-video w-full bg-[#101010]">
                <iframe
                  src={episode.embed_url!}
                  title={`${episode.title} player`}
                  className="w-full h-full border-0"
                  loading="lazy"
                  allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                  allowFullScreen
                />
              </div>
              <div className="px-5 py-3 flex items-center justify-between gap-3 border-t border-[#F5F0E8]/10 text-xs text-[#A5A19A]">
                <span className="font-mono-tech uppercase tracking-wider">
                  External Embed
                </span>
                <a
                  href={episode.embed_url!}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[#F47735] hover:text-[#FF9B62] font-mono-tech"
                >
                  Open in new tab <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          ) : episode.embed_url ? (
            <div className="rounded-2xl bg-[#181818] border border-[#F5F0E8]/10 p-5 text-sm text-[#A5A19A]">
              External embed URL could not be loaded safely.
            </div>
          ) : null}

          {!episode.audio_url && !episode.embed_url && (
            <div className="rounded-2xl bg-[#181818] border border-[#F5F0E8]/10 p-6 text-sm text-[#A5A19A]">
              External audio or embed link is not attached yet.
            </div>
          )}

          {showReleasedVideoLinks && (
            <div className="rounded-2xl bg-[#181818] border border-[#F47735]/30 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <Video className="w-4 h-4 text-[#F47735]" />
                <span className="font-mono-tech text-xs uppercase tracking-widest text-[#F5F0E8]">
                  Watch Full Video &amp; Clips
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                {hasSafeYoutube && (
                  <a
                    href={episode.youtube_url!}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#F47735] hover:bg-[#FF9B62] text-[#101010] font-semibold text-xs transition-colors min-h-[40px]"
                  >
                    <Youtube className="w-4 h-4" />
                    Watch on YouTube
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                )}
                {hasSafeInstagram && (
                  <a
                    href={episode.instagram_url!}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-[#F5F0E8]/20 hover:border-[#F47735] text-[#F5F0E8] font-semibold text-xs transition-colors min-h-[40px]"
                  >
                    <Instagram className="w-4 h-4 text-[#F47735]" />
                    Instagram Reel
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>
          )}
        </section>

        {/* Guest Profile Card */}
        {episode.guest && (
          <section className="rounded-2xl bg-[#181818] border border-[#F5F0E8]/10 p-6 sm:p-8 space-y-4">
            <p className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[#F47735]">
              Featured Guest
            </p>
            <div className="flex flex-col sm:flex-row items-start gap-5">
              {episode.guest.photo_url ? (
                <img
                  src={episode.guest.photo_url}
                  alt={episode.guest.full_name}
                  className="w-20 h-20 rounded-2xl object-cover border border-[#F5F0E8]/15 shrink-0"
                />
              ) : (
                <div className="w-20 h-20 rounded-2xl bg-[#252525] border border-[#F5F0E8]/10 flex items-center justify-center shrink-0">
                  <User className="w-8 h-8 text-[#F47735]" />
                </div>
              )}

              <div className="space-y-2 flex-1 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display text-2xl font-bold">
                      {episode.guest.full_name}
                    </h2>
                    {(episode.guest.startup_name ||
                      episode.guest.startup_stage) && (
                      <p className="font-mono-tech text-xs text-[#F47735] mt-0.5">
                        {[
                          episode.guest.startup_name,
                          episode.guest.startup_stage,
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    )}
                  </div>

                  {isSafeHttpUrl(episode.guest.linkedin_url) && (
                    <a
                      href={episode.guest.linkedin_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#F5F0E8]/15 hover:border-[#F47735] font-mono-tech text-xs text-[#F5F0E8] transition-colors"
                    >
                      LinkedIn <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>

                {(episode.guest.department ||
                  episode.guest.graduation_year) && (
                  <p className="font-mono-tech text-xs text-[#A5A19A]">
                    {[
                      episode.guest.department,
                      episode.guest.graduation_year
                        ? `Class of ${episode.guest.graduation_year}`
                        : null,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                )}

                {episode.guest.bio && (
                  <p className="text-sm text-[#A5A19A] leading-relaxed pt-1">
                    {episode.guest.bio}
                  </p>
                )}
              </div>
            </div>
          </section>
        )}

        {/* Key Takeaways & Chapters */}
        {(takeaways.length > 0 || chapters.length > 0) && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {takeaways.length > 0 && (
              <section className="rounded-2xl bg-[#181818] border border-[#F5F0E8]/10 p-6 space-y-4">
                <h2 className="inline-flex items-center gap-2 font-mono-tech text-xs uppercase tracking-[0.22em] text-[#F47735]">
                  <Sparkles className="w-4 h-4" />
                  Key Takeaways
                </h2>
                <ul className="space-y-3">
                  {takeaways.map((point, index) => (
                    <li
                      key={`${index}-${point.slice(0, 16)}`}
                      className="flex items-start gap-3 text-sm text-[#F5F0E8]/90 leading-relaxed"
                    >
                      <span className="font-mono-tech text-xs text-[#F47735] pt-0.5">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {chapters.length > 0 && (
              <section className="rounded-2xl bg-[#181818] border border-[#F5F0E8]/10 p-6 space-y-4">
                <h2 className="inline-flex items-center gap-2 font-mono-tech text-xs uppercase tracking-[0.22em] text-[#F47735]">
                  <ListOrdered className="w-4 h-4" />
                  Chapters
                </h2>
                <ol className="space-y-2.5">
                  {chapters.map((chapter, index) => (
                    <li
                      key={`${chapter.time}-${index}`}
                      className="flex items-baseline gap-3 text-sm py-1.5 border-b border-[#F5F0E8]/5 last:border-b-0"
                    >
                      <span className="font-mono-tech text-xs text-[#F47735] shrink-0 tabular-nums">
                        {chapter.time}
                      </span>
                      <span className="text-[#F5F0E8]/90">{chapter.title}</span>
                    </li>
                  ))}
                </ol>
              </section>
            )}
          </div>
        )}

        {/* Show Notes */}
        {episode.show_notes && (
          <section className="rounded-2xl bg-[#181818] border border-[#F5F0E8]/10 p-6 sm:p-8 space-y-3">
            <h2 className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[#F47735]">
              Show Notes
            </h2>
            <div className="text-sm sm:text-base text-[#F5F0E8]/85 leading-relaxed whitespace-pre-wrap">
              {episode.show_notes}
            </div>
          </section>
        )}

        {/* Linked Startup Story Card */}
        {episode.linkedStory && (
          <section className="rounded-2xl bg-[#252525] border border-[#F47735]/35 p-6 sm:p-8">
            <Link
              href={`/stories/${episode.linkedStory.slug}`}
              className="group flex flex-col sm:flex-row sm:items-center justify-between gap-6"
            >
              <div className="space-y-2 max-w-2xl">
                <p className="inline-flex items-center gap-2 font-mono-tech text-xs uppercase tracking-[0.22em] text-[#F47735]">
                  <BookOpen className="w-3.5 h-3.5" />
                  Linked Startup Story ·{" "}
                  {episode.linkedStory.reading_minutes ?? 4} min read
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold group-hover:text-[#FF9B62] transition-colors">
                  {episode.linkedStory.title}
                </h2>
                {episode.linkedStory.excerpt && (
                  <p className="text-sm text-[#A5A19A] line-clamp-2 leading-relaxed">
                    {episode.linkedStory.excerpt}
                  </p>
                )}
              </div>
              <span className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#F47735] group-hover:bg-[#FF9B62] text-[#101010] font-semibold text-xs tracking-wide shrink-0 transition-colors">
                Read Story <ArrowUpRight className="w-4 h-4" />
              </span>
            </Link>
          </section>
        )}
      </div>
    </main>
  );
}
