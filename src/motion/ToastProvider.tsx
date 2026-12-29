"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { motion, AnimatePresence } from "motion/react";

export interface ToastItem {
  id: string;
  title: string;
  onUndo?: () => void;
  durationMs?: number;
}

interface ToastContextValue {
  pushToast: (toast: Omit<ToastItem, "id">) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within ToastProvider");
  }
  return ctx;
}

function ToastCard({
  item,
  onDismiss,
}: {
  item: ToastItem;
  onDismiss: (id: string) => void;
}) {
  const duration = item.durationMs ?? 4500;
  const [remainingPct, setRemainingPct] = useState(1);

  useEffect(() => {
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const elapsed = now - start;
      const pct = Math.max(0, 1 - elapsed / duration);
      setRemainingPct(pct);
      if (pct <= 0) {
        onDismiss(item.id);
      } else {
        raf = requestAnimationFrame(tick);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [duration, item.id, onDismiss]);

  const radius = 9;
  const circumference = 2 * Math.PI * radius;

  return (
    <motion.div
      layout
      drag="x"
      dragConstraints={{ left: 0, right: 240 }}
      dragElastic={0.2}
      onDragEnd={(_, info) => {
        if (info.offset.x > 80 || info.velocity.x > 400) {
          onDismiss(item.id);
        }
      }}
      initial={{ opacity: 0, y: 16, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, x: 120, scale: 0.95 }}
      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
      className="flex items-center justify-between gap-3 rounded-2xl bg-[#252525] border border-[#F5F0E8]/15 px-4 py-3 shadow-xl min-w-[260px] max-w-sm cursor-grab active:cursor-grabbing"
    >
      <span className="text-xs sm:text-sm text-[#F5F0E8]">{item.title}</span>
      <div className="flex items-center gap-2 shrink-0">
        {item.onUndo && (
          <button
            type="button"
            onClick={() => {
              item.onUndo?.();
              onDismiss(item.id);
            }}
            className="text-xs font-mono-tech uppercase text-[#F47735] hover:text-[#FF9B62]"
          >
            Undo
          </button>
        )}
        <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
          <circle
            cx="12"
            cy="12"
            r={radius}
            fill="none"
            stroke="rgba(245,240,232,0.12)"
            strokeWidth="2"
          />
          <circle
            cx="12"
            cy="12"
            r={radius}
            fill="none"
            stroke="#F47735"
            strokeWidth="2"
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - remainingPct)}
            transform="rotate(-90 12 12)"
          />
        </svg>
      </div>
    </motion.div>
  );
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback((toast: Omit<ToastItem, "id">) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
  }, []);

  return (
    <ToastContext.Provider value={{ pushToast }}>
      {children}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 pointer-events-none">
        <AnimatePresence mode="popLayout">
          {toasts.map((item) => (
            <div key={item.id} className="pointer-events-auto">
              <ToastCard item={item} onDismiss={dismiss} />
            </div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}
