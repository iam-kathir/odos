"use client";

import Link from "next/link";
import { Pause, Play, X, ArrowUpRight } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useGlobalAudio } from "@/context/GlobalAudioContext";

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "00:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function GlobalMiniPlayer() {
  const {
    track,
    isPlaying,
    currentTime,
    duration,
    playbackRate,
    togglePlay,
    seek,
    cycleRate,
    dismiss,
  } = useGlobalAudio();

  return (
    <AnimatePresence>
      {track && (
        <motion.aside
          key="global-mini-player"
          aria-label="Persistent episode audio player"
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="fixed bottom-4 inset-x-4 sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2 sm:w-full sm:max-w-2xl z-50 rounded-2xl odos-glass p-3 sm:px-5 sm:py-3.5 shadow-2xl"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <motion.button
                type="button"
                onClick={togglePlay}
                whileTap={{ scale: 0.92 }}
                aria-label={isPlaying ? `Pause ${track.title}` : `Play ${track.title}`}
                className="w-11 h-11 rounded-full bg-[#F47735] hover:bg-[#FF9B62] text-[#101010] flex items-center justify-center shrink-0 transition-colors"
              >
                {isPlaying ? (
                  <Pause className="w-4 h-4" />
                ) : (
                  <Play className="w-4 h-4 ml-0.5" />
                )}
              </motion.button>

              <div className="min-w-0">
                <p className="font-mono-tech text-[10px] uppercase tracking-widest text-[#F47735]">
                  EP. {String(track.episodeNumber).padStart(3, "0")}
                  {track.guestName ? ` · ${track.guestName}` : ""}
                </p>
                <Link
                  href={`/episodes/${track.slug}`}
                  className="text-xs sm:text-sm font-medium text-[#F5F0E8] hover:text-[#FF9B62] truncate inline-flex items-center gap-1 max-w-full"
                >
                  <span className="truncate">{track.title}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                </Link>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span className="hidden sm:inline font-mono-tech text-[11px] text-[#A5A19A] tabular-nums">
                {formatTime(currentTime)} / {formatTime(duration)}
              </span>

              <button
                type="button"
                onClick={cycleRate}
                className="px-2.5 py-1.5 rounded-full border border-[#F5F0E8]/15 hover:border-[#F47735] font-mono-tech text-[11px] text-[#F5F0E8] min-h-[36px] min-w-[40px]"
              >
                {playbackRate}x
              </button>

              <button
                type="button"
                onClick={dismiss}
                aria-label="Close mini player"
                className="w-9 h-9 rounded-full border border-[#F5F0E8]/15 hover:border-[#F47735] flex items-center justify-center text-[#A5A19A] hover:text-[#F5F0E8]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <input
            type="range"
            min={0}
            max={duration || 100}
            value={currentTime}
            disabled={duration <= 0}
            aria-label="Seek persistent audio position"
            onChange={(e) => seek(Number(e.target.value))}
            className="mt-2 w-full h-1 accent-[#F47735] cursor-pointer"
          />
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
