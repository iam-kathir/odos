"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { motion } from "motion/react";

interface AudioPlayerDockProps {
  audioUrl: string;
  title: string;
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

export function AudioPlayerDock({ audioUrl, title }: AudioPlayerDockProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [rate, setRate] = useState<1 | 1.25 | 1.5>(1);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onTime = () => setCurrentTime(audio.currentTime);
    const onMeta = () => setDuration(audio.duration || 0);
    const onEnded = () => setPlaying(false);

    audio.addEventListener("timeupdate", onTime);
    audio.addEventListener("loadedmetadata", onMeta);
    audio.addEventListener("ended", onEnded);

    return () => {
      audio.removeEventListener("timeupdate", onTime);
      audio.removeEventListener("loadedmetadata", onMeta);
      audio.removeEventListener("ended", onEnded);
    };
  }, []);

  const togglePlay = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) {
      audio.pause();
      setPlaying(false);
    } else {
      try {
        await audio.play();
        setPlaying(true);
      } catch {
        setPlaying(false);
      }
    }
  };

  const cycleRate = () => {
    const next = rate === 1 ? 1.25 : rate === 1.25 ? 1.5 : 1;
    setRate(next);
    if (audioRef.current) {
      audioRef.current.playbackRate = next;
    }
  };

  const progress = duration > 0 ? currentTime / duration : 0;

  return (
    <div className="rounded-2xl bg-[#181818] border border-[#F5F0E8]/10 p-5 sm:p-6 space-y-4">
      <audio ref={audioRef} src={audioUrl} preload="metadata" />

      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <motion.button
            type="button"
            onClick={togglePlay}
            whileTap={{ scale: 0.92 }}
            aria-label={playing ? `Pause ${title}` : `Play ${title}`}
            className="w-12 h-12 rounded-full bg-[#F47735] hover:bg-[#FF9B62] text-[#101010] flex items-center justify-center shrink-0 transition-colors"
          >
            {playing ? (
              <Pause className="w-5 h-5" />
            ) : (
              <Play className="w-5 h-5 ml-0.5" />
            )}
          </motion.button>
          <div className="min-w-0">
            <p className="font-mono-tech text-[11px] uppercase tracking-widest text-[#F47735]">
              {playing ? "Playing" : "Paused"}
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
          {rate}x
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
                scaleY: playing ? [amp * 0.6, amp, amp * 0.7] : amp * 0.7,
              }}
              transition={
                playing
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
          {formatTime(currentTime)}
        </span>
        <input
          type="range"
          min={0}
          max={duration || 100}
          value={currentTime}
          disabled={duration <= 0}
          aria-label="Seek audio position"
          onChange={(e) => {
            const nextTime = Number(e.target.value);
            setCurrentTime(nextTime);
            if (audioRef.current) {
              audioRef.current.currentTime = nextTime;
            }
          }}
          className="flex-1 accent-[#F47735] cursor-pointer"
        />
        <span className="font-mono-tech text-xs text-[#A5A19A] tabular-nums">
          {formatTime(duration)}
        </span>
      </div>
    </div>
  );
}
