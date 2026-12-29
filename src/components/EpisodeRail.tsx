"use client";

import { useCallback, useEffect, useRef, useState, ViewTransition } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight, Mic2, Play } from "lucide-react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react";
import { LiquidBookmark } from "@/motion/LiquidBookmark";
import { useGlobalAudio } from "@/context/GlobalAudioContext";
import type { PublicEpisodeWithGuest } from "@/lib/data/publicQueries";

function formatDuration(seconds: number | null): string | null {
  if (!seconds || seconds <= 0) return null;
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function formatDate(dateStr: string | null): string | null {
  if (!dateStr) return null;
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function SeasonPlaceholderCard() {
  return (
    <div className="rounded-3xl bg-[#101010] border border-[#F5F0E8]/10 p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
      <div className="lg:col-span-5 aspect-video rounded-2xl bg-[#181818] border border-[#F5F0E8]/10 relative overflow-hidden flex items-center justify-center p-6">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(244,119,53,0.16),transparent_65%)]"
        />
        <div
          aria-hidden="true"
          className="w-36 h-36 sm:w-44 sm:h-44 rounded-full border border-[#F47735]/35 flex items-center justify-center"
        >
          <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full border border-[#F5F0E8]/15 flex items-center justify-center">
            <Mic2 className="w-6 h-6 text-[#F47735]" />
          </div>
        </div>
        <span className="absolute top-4 left-4 inline-flex items-center gap-2 rounded-full bg-[#101010]/85 border border-[#F5F0E8]/15 px-3 py-1 font-mono-tech text-[11px] uppercase tracking-widest text-[#F47735]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#F47735] animate-pulse" />
          Season 01 // In Production
        </span>
      </div>

      <div className="lg:col-span-7 space-y-4">
        <p className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[#F47735]">
          Upcoming Releases
        </p>
        <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#F5F0E8]">
          First interviews are in production.
        </h3>
        <p className="text-sm sm:text-base text-[#A5A19A] leading-relaxed max-w-xl">
          Published podcast episodes, audio players, and video links will appear
          here automatically once released from the ODOS admin studio.
        </p>
        <div className="pt-2 flex flex-wrap items-center gap-3">
          <Link
            href="/register"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#F47735] hover:bg-[#FF9B62] text-[#101010] font-semibold text-xs sm:text-sm tracking-wide transition-colors min-h-[44px]"
          >
            Apply as a Guest <ArrowUpRight className="w-4 h-4" />
          </Link>
          <Link
            href="/episodes"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-full border border-[#F5F0E8]/20 hover:border-[#F47735] text-xs sm:text-sm text-[#F5F0E8] transition-colors min-h-[44px]"
          >
            Episode Archive
          </Link>
        </div>
      </div>
    </div>
  );
}

/**
 * Horizontal drag, wheel, and keyboard-accessible gallery for published episodes.
 */
export function EpisodeRail({
  episodes,
}: {
  episodes: PublicEpisodeWithGuest[];
}) {
  if (episodes.length === 0) {
    return <SeasonPlaceholderCard />;
  }
  return <EpisodeRailGallery episodes={episodes} />;
}

function EpisodeRailGallery({
  episodes,
}: {
  episodes: PublicEpisodeWithGuest[];
}) {
  const prefersReducedMotion = useReducedMotion();
  const { playEpisode } = useGlobalAudio();
  const railRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const dragState = useRef({
    isDown: false,
    startX: 0,
    scrollLeft: 0,
    moved: false,
  });
  const [isDragging, setIsDragging] = useState(false);
  const [activeCard, setActiveCard] = useState(0);
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(episodes.length > 1);

  const { scrollX } = useScroll({ container: railRef });
  const scrollVelocity = useVelocity(scrollX);
  const rawSkew = useTransform(scrollVelocity, [-1800, 0, 1800], [-3.2, 0, 3.2]);
  const smoothSkew = useSpring(rawSkew, { stiffness: 320, damping: 30 });

  const updateScrollControls = useCallback(() => {
    const rail = railRef.current;
    if (!rail) return;
    setCanScrollPrev(rail.scrollLeft > 8);
    setCanScrollNext(
      rail.scrollLeft + rail.clientWidth < rail.scrollWidth - 8
    );
  }, []);

  useEffect(() => {
    updateScrollControls();
    window.addEventListener("resize", updateScrollControls);
    return () => window.removeEventListener("resize", updateScrollControls);
  }, [episodes.length, updateScrollControls]);

  const scrollByCard = (direction: -1 | 1) => {
    const rail = railRef.current;
    if (!rail) return;
    const step = Math.min(430, Math.max(280, rail.clientWidth * 0.78));
    rail.scrollBy({
      left: direction * step,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    if ((e.target as HTMLElement).closest("button, a")) return;
    const rail = railRef.current;
    if (!rail) return;
    dragState.current = {
      isDown: true,
      startX: e.pageX,
      scrollLeft: rail.scrollLeft,
      moved: false,
    };
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragState.current.isDown) return;
    const rail = railRef.current;
    if (!rail) return;
    const dx = e.pageX - dragState.current.startX;
    if (Math.abs(dx) > 6) {
      dragState.current.moved = true;
    }
    rail.scrollLeft = dragState.current.scrollLeft - dx;
  };

  const endDrag = () => {
    dragState.current.isDown = false;
    setIsDragging(false);
    window.setTimeout(() => {
      dragState.current.moved = false;
    }, 40);
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    const rail = railRef.current;
    if (!rail) return;
    if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;

    const atStart = rail.scrollLeft <= 1;
    const atEnd = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 1;
    if ((e.deltaY < 0 && atStart) || (e.deltaY > 0 && atEnd)) {
      return;
    }

    e.preventDefault();
    rail.scrollLeft += e.deltaY;
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      scrollByCard(1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      scrollByCard(-1);
    }
  };

  return (
    <div
      className="space-y-4"
      role="region"
      aria-roledescription="carousel"
      aria-label="Released podcast episodes"
    >
      <div className="flex items-center justify-between gap-4">
        <p className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#A5A19A]">
          Drag, scroll, or use arrow keys · {episodes.length}{" "}
          {episodes.length === 1 ? "episode" : "episodes"}
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => scrollByCard(-1)}
            disabled={!canScrollPrev}
            aria-label="Scroll to previous episodes"
            className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-full border border-[#F5F0E8]/15 flex items-center justify-center text-[#F5F0E8] hover:border-[#F47735] hover:text-[#F47735] disabled:opacity-30 disabled:pointer-events-none transition-colors focus-visible:outline-2 focus-visible:outline-[#F47735]"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollByCard(1)}
            disabled={!canScrollNext}
            aria-label="Scroll to next episodes"
            className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-full border border-[#F5F0E8]/15 flex items-center justify-center text-[#F5F0E8] hover:border-[#F47735] hover:text-[#F47735] disabled:opacity-30 disabled:pointer-events-none transition-colors focus-visible:outline-2 focus-visible:outline-[#F47735]"
          >
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div
        ref={railRef}
        tabIndex={0}
        onScroll={updateScrollControls}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerLeave={endDrag}
        onPointerCancel={endDrag}
        onWheel={handleWheel}
        onKeyDown={handleKeyDown}
        aria-label="Episode cards gallery"
        className={`flex gap-5 overflow-x-auto snap-x snap-mandatory pb-3 no-scrollbar select-none focus-visible:outline-2 focus-visible:outline-[#F47735] focus-visible:outline-offset-4 rounded-2xl ${
          isDragging ? "cursor-grabbing" : "cursor-grab"
        }`}
      >
        {episodes.map((ep, idx) => {
          const epLabel = `EP. ${String(ep.episode_number).padStart(3, "0")}`;
          const durationLabel = formatDuration(ep.duration_seconds);
          const publishedLabel = formatDate(ep.published_at);
          const mediaSrc = ep.thumbnail_url || ep.guest?.photo_url;

          return (
            <ViewTransition key={ep.id} name={`episode-card-${ep.slug}`}>
              <motion.article
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                style={prefersReducedMotion ? undefined : { skewX: smoothSkew }}
                className="group snap-start shrink-0 w-[84vw] sm:w-[376px] lg:w-[412px] rounded-2xl bg-[#101010] border border-[#F5F0E8]/10 hover:border-[#F47735]/55 transition-colors overflow-hidden flex flex-col"
              >
                <div className="relative aspect-video w-full overflow-hidden bg-[#181818] border-b border-[#F5F0E8]/10">
                  <Link
                    href={`/episodes/${ep.slug}`}
                    transitionTypes={["transition-to-detail"]}
                    onClick={(e) => {
                      if (dragState.current.moved) e.preventDefault();
                    }}
                    tabIndex={-1}
                    aria-hidden="true"
                    className="block w-full h-full"
                  >
                    {mediaSrc ? (
                      <img
                        src={mediaSrc}
                        alt={ep.title}
                        loading="lazy"
                        decoding="async"
                        draggable={false}
                        className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center relative p-6">
                        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(244,119,53,0.14),transparent_70%)]" />
                        <span className="font-mono-tech text-xs tracking-[0.26em] text-[#F47735]">
                          ODOS // {epLabel}
                        </span>
                        <span className="mt-2 font-display text-2xl font-bold text-[#F5F0E8]/25">
                          ONE DAY ONE STARTUP
                        </span>
                      </div>
                    )}
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#101010]/85 via-transparent to-[#101010]/30 pointer-events-none"
                    />
                  </Link>

                  <div className="absolute top-3 left-3 flex items-center gap-2 pointer-events-none">
                    <span className="rounded-full bg-[#101010]/85 border border-[#F5F0E8]/15 px-3 py-1 font-mono-tech text-[11px] tracking-wider text-[#F47735]">
                      {epLabel}
                    </span>
                    {durationLabel && (
                      <span className="rounded-full bg-[#101010]/85 border border-[#F5F0E8]/15 px-2.5 py-1 font-mono-tech text-[11px] text-[#F5F0E8]">
                        {durationLabel}
                      </span>
                    )}
                  </div>

                  <div className="absolute top-2.5 right-2.5 z-10 flex items-center gap-1.5">
                    {ep.audio_url && (
                      <button
                        type="button"
                        aria-label={`Play ${ep.title} in mini player`}
                        onClick={() =>
                          playEpisode({
                            slug: ep.slug,
                            title: ep.title,
                            episodeNumber: ep.episode_number,
                            audioUrl: ep.audio_url!,
                            guestName: ep.guest?.full_name ?? null,
                          })
                        }
                        className="w-11 h-11 rounded-full bg-[#F47735] hover:bg-[#FF9B62] text-[#101010] flex items-center justify-center transition-colors shadow-lg"
                      >
                        <Play className="w-4 h-4 ml-0.5" />
                      </button>
                    )}
                    <LiquidBookmark id={ep.id} label={ep.title} />
                  </div>
                </div>

                <Link
                  href={`/episodes/${ep.slug}`}
                  transitionTypes={["transition-to-detail"]}
                  onClick={(e) => {
                    if (dragState.current.moved) e.preventDefault();
                  }}
                  draggable={false}
                  className="flex-1 p-5 sm:p-6 flex flex-col justify-between gap-4 focus-visible:outline-2 focus-visible:outline-[#F47735] focus-visible:outline-offset-[-2px]"
                >
                  <div className="space-y-2.5">
                    {ep.guest && (
                      <p className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[#A5A19A] truncate">
                        {ep.guest.full_name}
                        {ep.guest.startup_name
                          ? ` · ${ep.guest.startup_name}`
                          : ""}
                      </p>
                    )}
                    <h3 className="font-display text-xl sm:text-2xl font-bold text-[#F5F0E8] group-hover:text-[#FF9B62] transition-colors line-clamp-2">
                      {ep.title}
                    </h3>
                    {ep.summary && (
                      <p className="text-sm text-[#A5A19A] leading-relaxed line-clamp-2">
                        {ep.summary}
                      </p>
                    )}
                  </div>

                  <div className="pt-3 border-t border-[#F5F0E8]/10 flex items-center justify-between gap-2 text-xs font-mono-tech">
                    <span className="text-[#A5A19A]">
                      {publishedLabel ??
                        (ep.video_state === "released"
                          ? "VIDEO RELEASED"
                          : "AUDIO EDITION")}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-[#F47735] group-hover:text-[#FF9B62] transition-colors">
                      Listen <ArrowUpRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </Link>
              </motion.article>
            </ViewTransition>
          );
        })}
      </div>

      {/* Cuesheet-inspired Episode Timeline Jump Bar */}
      {episodes.length > 1 && (
        <div
          className="flex items-center gap-2 overflow-x-auto pt-2 no-scrollbar"
          aria-label="Episode timeline"
        >
          {episodes.map((ep, idx) => {
            const isActive = idx === activeCard;
            return (
              <button
                key={ep.id}
                type="button"
                onClick={() => {
                  setActiveCard(idx);
                  cardRefs.current[idx]?.scrollIntoView({
                    behavior: prefersReducedMotion ? "auto" : "smooth",
                    inline: "start",
                    block: "nearest",
                  });
                }}
                className={`px-3 py-1.5 rounded-full font-mono-tech text-[11px] whitespace-nowrap border transition-colors min-h-[36px] ${
                  isActive
                    ? "bg-[#F47735] text-[#101010] border-transparent font-semibold"
                    : "bg-[#181818] text-[#A5A19A] border-[#F5F0E8]/10 hover:text-[#F5F0E8]"
                }`}
              >
                EP. {String(ep.episode_number).padStart(3, "0")}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
