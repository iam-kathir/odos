"use client";

import { useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function ScrollChoreography({ children }: { children: ReactNode }) {
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".hero-reveal", {
          y: 44,
          opacity: 0,
          duration: 0.9,
          stagger: 0.08,
          ease: "power4.out",
          clearProps: "transform",
        });

        // Continuous Hero 3D microphone stage scroll parallax
        gsap.to(".hero-parallax-stage", {
          yPercent: 18,
          scale: 0.92,
          opacity: 0.35,
          ease: "none",
          scrollTrigger: {
            trigger: ".hero-section",
            start: "top top",
            end: "bottom top",
            scrub: 0.6,
          },
        });

        // Scrubbed horizontal editorial marquee
        gsap.to(".odos-marquee-track", {
          xPercent: -25,
          ease: "none",
          scrollTrigger: {
            trigger: ".odos-marquee-band",
            start: "top bottom",
            end: "bottom top",
            scrub: 0.4,
          },
        });

        // Scrubbed watermark numbers
        gsap.utils.toArray<HTMLElement>(".beat-watermark").forEach((el) => {
          gsap.fromTo(
            el,
            { xPercent: -8, opacity: 0.04 },
            {
              xPercent: 8,
              opacity: 0.12,
              ease: "none",
              scrollTrigger: {
                trigger: el.closest("section") ?? el,
                start: "top bottom",
                end: "bottom top",
                scrub: 0.7,
              },
            }
          );
        });

        // Scrubbed How-It-Works step progress line
        const stepLine = document.querySelector(".steps-progress-line");
        if (stepLine) {
          gsap.fromTo(
            stepLine,
            { scaleX: 0 },
            {
              scaleX: 1,
              ease: "none",
              scrollTrigger: {
                trigger: "#how",
                start: "top 75%",
                end: "center 40%",
                scrub: 0.5,
              },
            }
          );
        }

        // Staggered rhythmic cascades per beat
        gsap.utils.toArray<HTMLElement>(".beat-section").forEach((section) => {
          const targets = section.querySelectorAll(".beat-stagger");
          if (!targets.length) return;
          gsap.from(targets, {
            y: 32,
            opacity: 0,
            duration: 0.72,
            stagger: 0.08,
            ease: "power3.out",
            clearProps: "transform",
            scrollTrigger: {
              trigger: section,
              start: "top 82%",
              once: true,
            },
          });
        });
      });

      return () => mm.revert();
    },
    { scope: containerRef }
  );

  return <div ref={containerRef}>{children}</div>;
}
