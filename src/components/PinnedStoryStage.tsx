"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { AnimatePresence, motion } from "motion/react";
import type { ParticipationStep } from "@/data/odos";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function PinnedStoryStage({ steps }: { steps: ParticipationStep[] }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<ScrollTrigger | null>(null);
  const [activeIdx, setActiveIdx] = useState(0);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(
        "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
        () => {
          triggerRef.current = ScrollTrigger.create({
            trigger: stageRef.current,
            start: "top top",
            end: `+=${steps.length * 420}`,
            pin: true,
            scrub: 0.4,
            onUpdate: (self) => {
              if (progressRef.current) {
                progressRef.current.style.transform = `scaleX(${self.progress})`;
              }
              const nextIdx = Math.min(
                steps.length - 1,
                Math.floor(self.progress * steps.length)
              );
              setActiveIdx(nextIdx);
            },
          });
        }
      );

      return () => {
        triggerRef.current = null;
        mm.revert();
      };
    },
    { scope: stageRef, dependencies: [steps.length] }
  );

  const handleSelectStep = (idx: number) => {
    setActiveIdx(idx);
    const st = triggerRef.current;
    if (st && st.end > st.start) {
      const targetProgress = (idx + 0.15) / steps.length;
      const targetY = st.start + (st.end - st.start) * targetProgress;
      window.scrollTo({ top: targetY, behavior: "smooth" });
    }
  };

  const current = steps[activeIdx] ?? steps[0];

  return (
    <section
      id="how"
      ref={stageRef}
      data-beat="05"
      className="relative overflow-hidden py-24 lg:py-28 px-5 sm:px-8 bg-[#F47735] text-[#101010] lg:min-h-screen flex items-center"
    >
      <div className="max-w-7xl mx-auto w-full space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-3">
            <p className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[#101010]/75 font-semibold">
              05 // How It Works
            </p>
            <h2 className="font-display text-4xl sm:text-6xl font-bold tracking-[-0.025em] leading-[1.05]">
              From idea to{" "}
              <span className="font-serif-accent italic font-normal">
                published story.
              </span>
            </h2>
          </div>

          <div className="hidden lg:flex items-center gap-3 font-mono-tech text-sm font-semibold">
            <span>CHAPTER</span>
            <span className="px-3 py-1 rounded-full bg-[#101010] text-[#F5F0E8]">
              {current.step} / 0{steps.length}
            </span>
          </div>
        </div>

        <div className="h-[3px] w-full bg-[#101010]/20 overflow-hidden rounded-full">
          <div
            ref={progressRef}
            className="h-full w-full bg-[#101010] origin-left will-change-transform"
            style={{ transform: "scaleX(0.25)" }}
          />
        </div>

        {/* Desktop Pinned Interactive Chapter Spotlight */}
        <div className="hidden lg:grid grid-cols-12 gap-10 items-center pt-4">
          <div className="col-span-5 space-y-2 border-l-2 border-[#101010]/20">
            {steps.map((item, idx) => {
              const isCurrent = idx === activeIdx;
              return (
                <button
                  key={item.step}
                  type="button"
                  onClick={() => handleSelectStep(idx)}
                  className={`w-full text-left pl-6 py-4 transition-all border-l-2 -ml-[2px] ${
                    isCurrent
                      ? "border-[#101010] text-[#101010] opacity-100"
                      : "border-transparent text-[#101010]/55 hover:text-[#101010]/90"
                  }`}
                >
                  <span className="font-mono-tech text-xs block mb-1">
                    STEP // {item.step}
                  </span>
                  <span className="font-display text-2xl font-bold block">
                    {item.title}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="col-span-7 rounded-3xl bg-[#101010] text-[#F5F0E8] p-12 min-h-[290px] flex flex-col justify-between shadow-2xl overflow-hidden">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={current.step}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -14 }}
                transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-8 flex-1 flex flex-col justify-between"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[#F47735]">
                    Chapter {current.step}
                  </span>
                  <span className="w-2.5 h-2.5 rounded-full bg-[#F47735]" />
                </div>
                <div className="space-y-4">
                  <h3 className="font-display text-4xl font-bold tracking-tight">
                    {current.title}
                  </h3>
                  <p className="text-lg text-[#A5A19A] leading-relaxed">
                    {current.description}
                  </p>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Mobile / Tablet Stacked Editorial Timeline */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:hidden divide-y sm:divide-y-0 sm:gap-6 border-y border-[#101010]/20">
          {steps.map((item) => (
            <div key={item.step} className="py-6 space-y-3">
              <span className="font-mono-tech text-xs font-semibold text-[#101010]/75">
                STEP // {item.step}
              </span>
              <h3 className="font-display text-2xl font-bold">{item.title}</h3>
              <p className="text-sm text-[#101010]/85 leading-relaxed">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
