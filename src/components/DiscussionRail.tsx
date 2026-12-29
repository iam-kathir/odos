"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "motion/react";
import type { DiscussionArea } from "@/data/odos";

function DiscussionCard({
  area,
  isSelected,
  onSelect,
  cardRef,
}: {
  area: DiscussionArea;
  isSelected: boolean;
  onSelect: () => void;
  cardRef: (el: HTMLElement | null) => void;
}) {
  const prefersReducedMotion = useReducedMotion();
  const rotateXRaw = useMotionValue(0);
  const rotateYRaw = useMotionValue(0);
  const rotateX = useSpring(rotateXRaw, { stiffness: 280, damping: 24 });
  const rotateY = useSpring(rotateYRaw, { stiffness: 280, damping: 24 });

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (
      prefersReducedMotion ||
      typeof window === "undefined" ||
      !window.matchMedia("(hover: hover) and (pointer: fine)").matches
    ) {
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    rotateYRaw.set(px * 7);
    rotateXRaw.set(-py * 7);
  };

  const handleMouseLeave = () => {
    rotateXRaw.set(0);
    rotateYRaw.set(0);
  };

  return (
    <motion.article
      ref={cardRef}
      id={`discussion-panel-${area.index}`}
      role="tabpanel"
      aria-labelledby={`discussion-tab-${area.index}`}
      tabIndex={0}
      onClick={onSelect}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
      style={
        prefersReducedMotion
          ? undefined
          : {
              rotateX,
              rotateY,
              transformPerspective: 900,
              transformStyle: "preserve-3d",
            }
      }
      className={`snap-start shrink-0 w-[82vw] sm:w-[340px] rounded-2xl p-6 border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#F47735] focus-visible:outline-offset-2 ${
        isSelected
          ? "bg-[#252525] border-[#F47735]/65 shadow-[0_14px_38px_rgba(244,119,53,0.12)]"
          : "bg-[#181818] border-[#F5F0E8]/10 hover:border-[#F5F0E8]/30"
      }`}
    >
      <div className="flex items-center justify-between mb-6">
        <span className="font-mono-tech text-xs tracking-widest text-[#F47735]">
          AREA // {area.index}
        </span>
        <span
          aria-hidden="true"
          className={`w-2 h-2 rounded-full transition-colors ${
            isSelected ? "bg-[#F47735]" : "bg-[#A5A19A]/30"
          }`}
        />
      </div>
      <h3 className="font-display text-2xl font-bold text-[#F5F0E8] mb-3">
        {area.title}
      </h3>
      <p className="text-sm text-[#F5F0E8]/90 leading-relaxed mb-3">
        {area.summary}
      </p>
      <p className="text-xs sm:text-sm text-[#A5A19A] leading-relaxed">
        {area.detail}
      </p>
    </motion.article>
  );
}

export function DiscussionRail({ areas }: { areas: DiscussionArea[] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const railRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const programmaticScrollTimer = useRef<number | null>(null);
  const isProgrammaticScroll = useRef(false);

  const selectArea = useCallback((idx: number, focusTab = false) => {
    setActiveIndex(idx);
    if (focusTab) {
      tabRefs.current[idx]?.focus();
    }

    isProgrammaticScroll.current = true;
    if (programmaticScrollTimer.current !== null) {
      window.clearTimeout(programmaticScrollTimer.current);
    }
    programmaticScrollTimer.current = window.setTimeout(() => {
      isProgrammaticScroll.current = false;
    }, 500);

    cardRefs.current[idx]?.scrollIntoView({
      behavior: "smooth",
      inline: "start",
      block: "nearest",
    });
  }, []);

  useEffect(() => {
    return () => {
      if (programmaticScrollTimer.current !== null) {
        window.clearTimeout(programmaticScrollTimer.current);
      }
    };
  }, []);

  const handleRailScroll = useCallback(() => {
    if (isProgrammaticScroll.current) return;
    const rail = railRef.current;
    if (!rail) return;

    const railLeft = rail.getBoundingClientRect().left;
    let closestIdx = 0;
    let minDistance = Number.POSITIVE_INFINITY;

    cardRefs.current.forEach((card, idx) => {
      if (!card) return;
      const dist = Math.abs(card.getBoundingClientRect().left - railLeft);
      if (dist < minDistance) {
        minDistance = dist;
        closestIdx = idx;
      }
    });

    setActiveIndex((prev) => (prev === closestIdx ? prev : closestIdx));
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!areas.length) return;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      selectArea((activeIndex + 1) % areas.length, true);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      selectArea((activeIndex - 1 + areas.length) % areas.length, true);
    } else if (e.key === "Home") {
      e.preventDefault();
      selectArea(0, true);
    } else if (e.key === "End") {
      e.preventDefault();
      selectArea(areas.length - 1, true);
    }
  };

  return (
    <div className="space-y-6">
      <div
        role="tablist"
        aria-label="Podcast discussion areas"
        onKeyDown={handleKeyDown}
        className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar"
      >
        {areas.map((area, idx) => {
          const isActive = idx === activeIndex;
          return (
            <button
              key={area.index}
              ref={(el) => {
                tabRefs.current[idx] = el;
              }}
              id={`discussion-tab-${area.index}`}
              role="tab"
              aria-selected={isActive}
              aria-controls={`discussion-panel-${area.index}`}
              tabIndex={isActive ? 0 : -1}
              type="button"
              onClick={() => selectArea(idx)}
              className={`relative px-4 py-2.5 rounded-full text-xs sm:text-sm whitespace-nowrap transition-colors min-h-[44px] focus-visible:outline-2 focus-visible:outline-[#F47735] focus-visible:outline-offset-2 ${
                isActive
                  ? "text-[#101010] font-semibold"
                  : "text-[#A5A19A] hover:text-[#F5F0E8]"
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="discussion-area-pill"
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-full bg-[#F47735]"
                />
              )}
              <span className="relative z-10 flex items-center gap-2">
                <span className="font-mono-tech text-[11px] opacity-80">
                  {area.index}
                </span>
                {area.title}
              </span>
            </button>
          );
        })}
      </div>

      <div
        ref={railRef}
        onScroll={handleRailScroll}
        className="flex gap-4 overflow-x-auto snap-x snap-mandatory pb-4 no-scrollbar"
        aria-label="Discussion areas cards"
      >
        {areas.map((area, idx) => (
          <DiscussionCard
            key={area.index}
            area={area}
            isSelected={idx === activeIndex}
            onSelect={() => selectArea(idx)}
            cardRef={(el) => {
              cardRefs.current[idx] = el;
            }}
          />
        ))}
      </div>
    </div>
  );
}
