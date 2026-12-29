"use client";

import { useRef, useState } from "react";
import { motion } from "motion/react";

interface HoldToConfirmButtonProps {
  label: string;
  confirmingLabel?: string;
  holdDurationMs?: number;
  onConfirm: () => void;
  className?: string;
}

export function HoldToConfirmButton({
  label,
  confirmingLabel = "Hold to confirm…",
  holdDurationMs = 1100,
  onConfirm,
  className = "",
}: HoldToConfirmButtonProps) {
  const [progress, setProgress] = useState(0);
  const [holding, setHolding] = useState(false);
  const rafRef = useRef<number | null>(null);
  const startRef = useRef<number>(0);

  const stopHold = () => {
    setHolding(false);
    setProgress(0);
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  };

  const startHold = () => {
    setHolding(true);
    startRef.current = performance.now();

    const step = (now: number) => {
      const elapsed = now - startRef.current;
      const pct = Math.min(1, elapsed / holdDurationMs);
      setProgress(pct);
      if (pct >= 1) {
        stopHold();
        onConfirm();
      } else {
        rafRef.current = requestAnimationFrame(step);
      }
    };

    rafRef.current = requestAnimationFrame(step);
  };

  return (
    <motion.button
      type="button"
      onPointerDown={startHold}
      onPointerUp={stopHold}
      onPointerLeave={stopHold}
      onPointerCancel={stopHold}
      whileTap={{ scale: 0.97 }}
      className={`relative overflow-hidden inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full border border-[#F47735]/50 text-xs font-mono-tech uppercase tracking-wider text-[#F5F0E8] select-none min-h-[42px] ${className}`}
    >
      <span
        aria-hidden="true"
        className="absolute inset-0 bg-[#F47735]/30 origin-left pointer-events-none"
        style={{ transform: `scaleX(${progress})` }}
      />
      <span className="relative z-10">
        {holding ? confirmingLabel : label}
      </span>
    </motion.button>
  );
}
