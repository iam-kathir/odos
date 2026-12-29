"use client";

import { motion } from "motion/react";

interface ToggleSwitchProps {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
}

export function ToggleSwitch({ checked, onChange, label }: ToggleSwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative w-12 h-7 rounded-full p-1 transition-colors ${
        checked ? "bg-[#F47735]" : "bg-[#252525]"
      }`}
    >
      <motion.span
        layout
        transition={{ type: "spring", stiffness: 520, damping: 24 }}
        whileTap={{ scaleX: 1.25, scaleY: 0.85 }}
        className={`block w-5 h-5 rounded-full ${
          checked ? "ml-auto bg-[#101010]" : "mr-auto bg-[#F5F0E8]"
        }`}
      />
    </button>
  );
}
