"use client";

import { Pause, Play } from "lucide-react";
import { motion } from "motion/react";
import { useGlobalAudio } from "@/context/GlobalAudioContext";

interface AudioPlayerDockProps {
  audioUrl: string;
  title: string;
  slug?: string;
  episodeNumber?: number;
  guestName?: string | null;
}

const WAVE_BARS = [
  0.35, 0.72, 0.48, 0.9, 0.62, 0.4, 0.85, 0.55, 0.95, 0.45, 0.76, 0.52,
  0.88, 0.38, 0.68, 0.92, 0.5, 0.78, 0.44, 0.82, 0.6, 0.34, 0.74, 0.56,
];

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "00:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function AudioPlayerDock({
  audioUrl,
  title,
  slug = "episode",
  episodeNumber = 1,
  guestName = null,
}: AudioPlayerDockProps) {
  const {
    track,
    isPlaying,
    currentTime,
    duration,
    playbackRate,
    playEpisode,
    togglePlay,
    seek,
    cycleRate,
  } = useGlobalAudio();

  const isCurrentTrack = track?.audioUrl === audioUrl && track?.slug === slug;
  const activePlaying = isCurrentTrack && isPlaying;
  const activeTime = isCurrentTrack ? currentTime : 0;
  const activeDuration = isCurrentTrack ? duration : 0;

  const handlePlayToggle = () => {
    if (isCurrentTrack) {
      togglePlay();
    } else {
      playEpisode({
        slug,
        title,
        episodeNumber,
        audioUrl,
        guestName,
      });
    }
  };

  const progress = activeDuration > 0 ? activeTime / activeDuration : 0;

  return (
    <div className="rounded-2xl odos-glass p-5 sm:p-6 space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <motion.button
            type="button"
            onClick={handlePlayToggle}
            whileTap={{ scale: 0.92 }}
            aria-label={activePlaying ? `Pause ${title}` : `Play ${title}`}
            className="w-12 h-12 rounded-full bg-[#F47735] hover:bg-[#FF9B62] text-[#101010] flex items-center justify-center shrink-0 transition-colors"
          >
            {activePlaying ? (
              <Pause className="w-5 h-5" />
            ) : (
              <Play className="w-5 h-5 ml-0.5" />
            )}
          </motion.button>
          <div className="min-w-0">
            <p className="font-mono-tech text-[11px] uppercase tracking-widest text-[#F47735]">
              {activePlaying ? "Playing" : "Ready"}
            </p>
            <p className="text-sm font-medium text-[#F5F0E8] truncate">
              {title}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={cycleRate}
          className="px-3.5 py-2 rounded-full border border-[#F5F0E8]/15 hover:border-[#F47735] font-mono-tech text-xs text-[#F5F0E8] min-h-[44px] min-w-[44px]"
        >
          {playbackRate}x
        </button>
      </div>

      {/* CORS-safe synchronized SVG waveform */}
      <div className="flex items-center gap-1 h-10" aria-hidden="true">
        {WAVE_BARS.map((amp, i) => {
          const barProgress = i / WAVE_BARS.length;
          const active = barProgress <= progress;
          return (
            <motion.span
              key={i}
              animate={{
                scaleY: activePlaying ? [amp * 0.6, amp, amp * 0.7] : amp * 0.7,
              }}
              transition={
                activePlaying
                  ? {
                      duration: 0.9,
                      repeat: Infinity,
                      repeatType: "mirror",
                      delay: i * 0.04,
                    }
                  : { duration: 0.2 }
              }
              className={`flex-1 h-full rounded-full origin-center ${
                active ? "bg-[#F47735]" : "bg-[#252525]"
              }`}
            />
          );
        })}
      </div>

      <div className="flex items-center gap-3">
        <span className="font-mono-tech text-xs text-[#A5A19A] tabular-nums">
          {formatTime(activeTime)}
        </span>
        <input
          type="range"
          min={0}
          max={activeDuration || 100}
          value={activeTime}
          disabled={!isCurrentTrack || activeDuration <= 0}
          aria-label="Seek audio position"
          onChange={(e) => seek(Number(e.target.value))}
          className="flex-1 accent-[#F47735] cursor-pointer"
        />
        <span className="font-mono-tech text-xs text-[#A5A19A] tabular-nums">
          {formatTime(activeDuration)}
        </span>
      </div>
    </div>
  );
}
