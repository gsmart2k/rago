"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { OutfitColor } from "@/lib/types";

interface ColorSwatchProps {
  color: OutfitColor;
  selected?: boolean;
  onClick?: () => void;
  index?: number;
}

export function ColorSwatch({ color, selected, onClick, index = 0 }: ColorSwatchProps) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      aria-label={color.name}
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, delay: index * 0.04, ease: [0.22, 1, 0.36, 1] }}
      className="group flex flex-col items-center gap-3"
    >
      <span
        className={cn(
          "relative flex items-center justify-center h-16 w-16 sm:h-20 sm:w-20 rounded-full transition-all duration-300 border",
          selected ? "border-gold" : "border-transparent group-hover:border-ink/30"
        )}
        style={{ padding: selected ? 4 : 4 }}
      >
        <span
          className="h-full w-full rounded-full border border-ink/10"
          style={{ backgroundColor: color.hex }}
        />
        {selected && (
          <motion.span
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="absolute -inset-1 rounded-full border border-gold"
          />
        )}
      </span>
      <span
        className={cn(
          "text-[10px] uppercase tracking-luxury transition-colors duration-300",
          selected ? "text-gold" : "text-gray-soft group-hover:text-ink"
        )}
      >
        {color.name}
      </span>
    </motion.button>
  );
}
