"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { MagneticButton } from "@/motion/MagneticButton";

const NAV_LINKS = [
  { label: "About", href: "#about" },
  { label: "Areas", href: "#areas" },
  { label: "How It Works", href: "#how" },
  { label: "Episodes", href: "/episodes" },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const toggleBtnRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mobileOpen) return;

    const drawer = drawerRef.current;
    const focusables = drawer
      ? Array.from(
          drawer.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        )
      : [];

    focusables[0]?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setMobileOpen(false);
        toggleBtnRef.current?.focus();
        return;
      }

      if (e.key === "Tab" && focusables.length > 0) {
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileOpen]);

  return (
    <header className="fixed top-0 inset-x-0 z-50 border-b border-[#F5F0E8]/10 bg-[#101010]/85 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
        <Link
          href="/"
          className="flex items-center gap-3 group focus-visible:outline-2 focus-visible:outline-[#F47735] focus-visible:outline-offset-4 rounded-sm"
        >
          <span className="w-2.5 h-2.5 rounded-full bg-[#F47735] group-hover:scale-125 transition-transform" />
          <span className="font-display font-bold tracking-tight text-lg text-[#F5F0E8]">
            ODOS
          </span>
          <span className="hidden sm:inline font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#A5A19A]">
            EDC // CIT
          </span>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-8 text-sm text-[#A5A19A]"
        >
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="hover:text-[#F5F0E8] transition-colors"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <MagneticButton
            href="/register"
            className="inline-flex items-center justify-center px-4 py-2 rounded-full bg-[#F47735] hover:bg-[#FF9B62] text-[#101010] text-xs sm:text-sm font-semibold tracking-wide transition-colors min-h-[40px]"
          >
            Register
          </MagneticButton>

          <button
            ref={toggleBtnRef}
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-menu"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            className="md:hidden w-10 h-10 rounded-full border border-[#F5F0E8]/15 flex items-center justify-center text-[#F5F0E8] focus-visible:outline-2 focus-visible:outline-[#F47735]"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-nav-menu"
            ref={drawerRef}
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="md:hidden border-t border-[#F5F0E8]/10 bg-[#101010] px-5 py-4 space-y-2"
          >
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="block py-2.5 text-base text-[#F5F0E8] hover:text-[#F47735] transition-colors focus-visible:outline-2 focus-visible:outline-[#F47735] rounded-sm"
              >
                {item.label}
              </Link>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                toggleBtnRef.current?.focus();
              }}
              className="mt-2 w-full py-2.5 rounded-full border border-[#F5F0E8]/15 text-xs font-mono-tech uppercase tracking-widest text-[#A5A19A] hover:text-[#F5F0E8]"
            >
              Close Menu
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
