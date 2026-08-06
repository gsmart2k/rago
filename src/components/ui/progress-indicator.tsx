"use client";

import { motion } from "framer-motion";

interface ProgressIndicatorProps {
  step: number;
  total: number;
  label: string;
}

export function ProgressIndicator({ step, total, label }: ProgressIndicatorProps) {
  const percent = (step / total) * 100;

  return (
    <div className="w-full">
      <div className="flex items-baseline justify-between mb-4">
        <span className="text-[11px] uppercase tracking-luxury text-gold">
          {String(step).padStart(2, "0")}{" "}
          <span className="text-gray-soft">/ {String(total).padStart(2, "0")}</span>
        </span>
        <span className="text-[11px] uppercase tracking-luxury text-gray-soft">
          {label}
        </span>
      </div>
      <div className="h-px w-full bg-ink/10 relative overflow-hidden">
        <motion.div
          className="absolute inset-y-0 left-0 bg-gold"
          initial={false}
          animate={{ width: `${percent}%` }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>
    </div>
  );
}
