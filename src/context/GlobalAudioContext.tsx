"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

export interface GlobalEpisodeTrack {
  slug: string;
  title: string;
  episodeNumber: number;
  audioUrl: string;
  guestName?: string | null;
}

interface GlobalAudioContextValue {
  track: GlobalEpisodeTrack | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  playbackRate: 1 | 1.25 | 1.5;
  playEpisode: (nextTrack: GlobalEpisodeTrack) => void;
  togglePlay: () => void;
  seek: (seconds: number) => void;
  cycleRate: () => void;
  dismiss: () => void;
}

const GlobalAudioContext = createContext<GlobalAudioContextValue | null>(null);

export function useGlobalAudio() {
  const ctx = useContext(GlobalAudioContext);
  if (!ctx) {
    throw new Error("useGlobalAudio must be used within GlobalAudioProvider");
  }
  return ctx;
}

export function GlobalAudioProvider({ children }: { children: ReactNode }) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [track, setTrack] = useState<GlobalEpisodeTrack | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackRate, setPlaybackRate] = useState<1 | 1.25 | 1.5>(1);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onTime = () => setCurrentTime(audio.currentTime);
    const onMeta = () => setDuration(audio.duration || 0);
    const onEnded = () => setIsPlaying(false);
    const onPause = () => setIsPlaying(false);
    const onPlay = () => setIsPlaying(true);

    audio.addEventListener("timeupdate", onTime);
    audio.addEventListener("loadedmetadata", onMeta);
    audio.addEventListener("ended", onEnded);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("play", onPlay);

    return () => {
      audio.removeEventListener("timeupdate", onTime);
      audio.removeEventListener("loadedmetadata", onMeta);
      audio.removeEventListener("ended", onEnded);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("play", onPlay);
    };
  }, []);

  const playEpisode = useCallback(
    async (nextTrack: GlobalEpisodeTrack) => {
      const audio = audioRef.current;
      if (!audio) return;

      const isSame = track?.slug === nextTrack.slug && track?.audioUrl === nextTrack.audioUrl;
      if (!isSame) {
        setTrack(nextTrack);
        setCurrentTime(0);
        setDuration(0);
        audio.src = nextTrack.audioUrl;
        audio.playbackRate = playbackRate;
      }

      try {
        await audio.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
    },
    [playbackRate, track]
  );

  const togglePlay = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio || !track) return;
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      try {
        await audio.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
    }
  }, [isPlaying, track]);

  const seek = useCallback((seconds: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = seconds;
    setCurrentTime(seconds);
  }, []);

  const cycleRate = useCallback(() => {
    setPlaybackRate((prev) => {
      const next = prev === 1 ? 1.25 : prev === 1.25 ? 1.5 : 1;
      if (audioRef.current) {
        audioRef.current.playbackRate = next;
      }
      return next;
    });
  }, []);

  const dismiss = useCallback(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
    }
    setTrack(null);
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
  }, []);

  return (
    <GlobalAudioContext.Provider
      value={{
        track,
        isPlaying,
        currentTime,
        duration,
        playbackRate,
        playEpisode,
        togglePlay,
        seek,
        cycleRate,
        dismiss,
      }}
    >
      {children}
      <audio ref={audioRef} preload="metadata" />
    </GlobalAudioContext.Provider>
  );
}
