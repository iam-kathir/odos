"use client";

import { useEffect, useId, useState } from "react";
import { motion, useReducedMotion } from "motion/react";

interface LiquidBookmarkProps {
  /** Optional unique ID to persist saved state in localStorage */
  id?: string;
  /** Accessible item name used in aria-label */
  label?: string;
  initialSaved?: boolean;
  onToggle?: (saved: boolean) => void;
  className?: string;
}

const BOOKMARK_PATH =
  "M6 4.5C6 3.67 6.67 3 7.5 3h9c.83 0 1.5.67 1.5 1.5v16.1a.4.4 0 0 1-.64.32L12 16.9l-5.36 4.02A.4.4 0 0 1 6 20.6V4.5Z";

/**
 * Tactile bookmark button with a clipped liquid fill and wave slosh transition.
 */
export function LiquidBookmark({
  id,
  label = "episode",
  initialSaved = false,
  onToggle,
  className = "",
}: LiquidBookmarkProps) {
  const clipId = useId();
  const prefersReducedMotion = useReducedMotion();
  const [saved, setSaved] = useState(initialSaved);

  useEffect(() => {
    if (!id) return;
    try {
      const stored = window.localStorage.getItem(`odos:bookmark:${id}`);
      if (stored === "1") {
        setSaved(true);
      } else if (stored === "0") {
        setSaved(false);
      }
    } catch {
      // Ignore storage access failures in private/restricted contexts
    }
  }, [id]);

  const handleToggle = () => {
    const next = !saved;
    setSaved(next);
    if (id) {
      try {
        window.localStorage.setItem(`odos:bookmark:${id}`, next ? "1" : "0");
      } catch {
        // Ignore storage write failures
      }
    }
    onToggle?.(next);
  };

  return (
    <motion.button
      type="button"
      onClick={handleToggle}
      aria-pressed={saved}
      aria-label={saved ? `Remove ${label} from saved` : `Save ${label}`}
      whileTap={prefersReducedMotion ? undefined : { scale: 0.9 }}
      whileHover={prefersReducedMotion ? undefined : { scale: 1.05 }}
      transition={{ type: "spring", stiffness: 420, damping: 24 }}
      className={`inline-flex items-center justify-center w-11 h-11 min-w-[44px] min-h-[44px] rounded-full border transition-colors focus-visible:outline-2 focus-visible:outline-[#F47735] focus-visible:outline-offset-2 ${
        saved
          ? "bg-[#181818]/90 border-[#F47735]/70 text-[#F47735]"
          : "bg-[#101010]/80 border-[#F5F0E8]/20 text-[#A5A19A] hover:border-[#F47735]/50 hover:text-[#F5F0E8]"
      } ${className}`}
    >
      <motion.svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        animate={
          prefersReducedMotion
            ? undefined
            : { scale: saved ? [1, 1.18, 1] : 1 }
        }
        transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
      >
        <defs>
          <clipPath id={clipId}>
            <path d={BOOKMARK_PATH} />
          </clipPath>
        </defs>

        <g clipPath={`url(#${clipId})`}>
          {/* Rising liquid body */}
          <motion.g
            initial={false}
            animate={{
              y: saved ? 0 : 23,
              x: saved && !prefersReducedMotion ? [0, -7, 3, 0] : 0,
            }}
            transition={{
              y: prefersReducedMotion
                ? { duration: 0.01 }
                : { type: "spring", stiffness: 220, damping: 20 },
              x: prefersReducedMotion
                ? { duration: 0.01 }
                : { duration: 0.72, ease: "easeInOut" },
            }}
          >
            <path
              d="M-8 3 C -4 0.5, 0 5.5, 4 3 C 8 0.5, 12 5.5, 16 3 C 20 0.5, 24 5.5, 28 3 C 32 0.5, 36 5.5, 40 3 L 40 26 L -8 26 Z"
              fill="#F47735"
            />
            <path
              d="M-8 3 C -4 0.5, 0 5.5, 4 3 C 8 0.5, 12 5.5, 16 3 C 20 0.5, 24 5.5, 28 3 C 32 0.5, 36 5.5, 40 3"
              stroke="#FF9B62"
              strokeWidth="1.2"
              fill="none"
            />
          </motion.g>
        </g>

        <path
          d={BOOKMARK_PATH}
          stroke={saved ? "#F47735" : "currentColor"}
          strokeWidth="1.75"
          strokeLinejoin="round"
        />
      </motion.svg>
    </motion.button>
  );
}
