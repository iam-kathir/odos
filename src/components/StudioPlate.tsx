interface StudioPlateProps {
  variant: "ivory" | "obsidian";
  eyebrow: string;
  headline: string;
  meta: string;
}

/**
 * Architectural typographic & geometric studio plate for Beats 2 and 3.
 * Uses locked 4:3 proportions until real EDC/CIT studio photography is uploaded.
 */
export function StudioPlate({
  variant,
  eyebrow,
  headline,
  meta,
}: StudioPlateProps) {
  const isIvory = variant === "ivory";

  return (
    <div
      className={`relative aspect-[4/3] w-full rounded-2xl overflow-hidden border p-6 sm:p-8 flex flex-col justify-between ${
        isIvory
          ? "bg-[#EAE3D5] text-[#101010] border-[#101010]/15 shadow-sm"
          : "odos-glass odos-glass-specular text-[#F5F0E8]"
      }`}
    >
      {/* Subtle architectural concentric signal arcs */}
      <svg
        aria-hidden="true"
        viewBox="0 0 400 300"
        className="absolute inset-0 w-full h-full opacity-35 pointer-events-none"
      >
        <circle
          cx="330"
          cy="70"
          r="95"
          fill="none"
          stroke={isIvory ? "#B44510" : "#F47735"}
          strokeWidth="1"
          strokeDasharray="4 6"
        />
        <circle
          cx="330"
          cy="70"
          r="150"
          fill="none"
          stroke={isIvory ? "rgba(16,16,16,0.18)" : "rgba(245,240,232,0.22)"}
          strokeWidth="1"
        />
        <line
          x1="24"
          y1="250"
          x2="376"
          y2="250"
          stroke={isIvory ? "rgba(16,16,16,0.14)" : "rgba(245,240,232,0.16)"}
          strokeWidth="1"
        />
      </svg>

      <div className="relative z-10 flex items-center justify-between gap-2">
        <span
          className={`font-mono-tech text-[11px] uppercase tracking-[0.22em] font-semibold ${
            isIvory ? "text-[#B44510]" : "text-[#F47735]"
          }`}
        >
          {eyebrow}
        </span>
        <span
          className={`w-2 h-2 rounded-full ${
            isIvory ? "bg-[#B44510]" : "bg-[#F47735]"
          }`}
        />
      </div>

      <div className="relative z-10 space-y-2 max-w-xs">
        <p className="font-display text-2xl sm:text-3xl font-bold leading-tight tracking-tight">
          {headline}
        </p>
        <p
          className={`font-mono-tech text-[11px] uppercase tracking-widest ${
            isIvory ? "text-[#252525]/75" : "text-[#A5A19A]"
          }`}
        >
          {meta}
        </p>
      </div>
    </div>
  );
}
