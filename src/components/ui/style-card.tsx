"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface StyleCardProps {
  label: string;
  description?: string;
  selected?: boolean;
  onClick?: () => void;
  index?: number;
}

export function StyleCard({
  label,
  description,
  selected,
  onClick,
  index = 0,
}: StyleCardProps) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: index * 0.06, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        "group relative w-full text-left px-7 py-6 border transition-colors duration-400 focus-visible:outline-none",
        selected
          ? "border-gold bg-gold/[0.06]"
          : "border-ink/15 hover:border-ink/40"
      )}
    >
      <div className="flex items-center justify-between gap-4">
        <div>
          <span
            className={cn(
              "font-serif text-xl sm:text-2xl transition-colors duration-300",
              selected ? "text-gold" : "text-ink"
            )}
          >
            {label}
          </span>
          {description && (
            <p className="mt-1 text-sm text-gray-soft">{description}</p>
          )}
        </div>
        <span
          className={cn(
            "shrink-0 h-2.5 w-2.5 rounded-full border transition-all duration-300",
            selected
              ? "border-gold bg-gold scale-100"
              : "border-ink/30 bg-transparent scale-90 group-hover:border-ink/60"
          )}
        />
      </div>
    </motion.button>
  );
}
