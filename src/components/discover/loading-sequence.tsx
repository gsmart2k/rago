"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const MESSAGES = [
  "Understanding your style...",
  "Analyzing color harmony...",
  "Crafting your recommendation...",
];

interface LoadingSequenceProps {
  onComplete: () => void;
}

export function LoadingSequence({ onComplete }: LoadingSequenceProps) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (index >= MESSAGES.length - 1) {
      const finish = setTimeout(onComplete, 1300);
      return () => clearTimeout(finish);
    }
    const next = setTimeout(() => setIndex((i) => i + 1), 1100);
    return () => clearTimeout(next);
  }, [index, onComplete]);

  return (
    <div className="fixed inset-0 z-[60] bg-surface flex flex-col items-center justify-center px-6">
      <div className="grain-overlay" />
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 3.2, repeat: Infinity, ease: "linear" }}
        className="relative h-20 w-20 rounded-full border border-ink/10 mb-12"
      >
        <span className="absolute -top-px left-1/2 -translate-x-1/2 h-2 w-px bg-gold" />
        <span className="absolute top-1/2 -right-px -translate-y-1/2 h-px w-2 bg-gold/50" />
        <span className="absolute -bottom-px left-1/2 -translate-x-1/2 h-2 w-px bg-gold/30" />
      </motion.div>

      <AnimatePresence mode="wait">
        <motion.p
          key={index}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="font-serif text-2xl sm:text-3xl text-ink text-center"
        >
          {MESSAGES[index]}
        </motion.p>
      </AnimatePresence>

      <div className="mt-10 flex gap-2">
        {MESSAGES.map((_, i) => (
          <span
            key={i}
            className={`h-1 w-1 rounded-full transition-colors duration-500 ${
              i <= index ? "bg-gold" : "bg-ink/15"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
