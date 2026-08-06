"use client";

import { useEffect } from "react";
import { X } from "lucide-react";
import { motion } from "framer-motion";

interface ModalProps {
  title: string;
  description?: string;
  onClose: () => void;
  children: React.ReactNode;
  size?: "sm" | "md" | "lg";
}

const SIZE_CLASSES: Record<NonNullable<ModalProps["size"]>, string> = {
  sm: "max-w-sm",
  md: "max-w-lg",
  lg: "max-w-3xl",
};

export function Modal({ title, description, onClose, children, size = "md" }: ModalProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
      <div className="absolute inset-0" onClick={onClose} />
      <motion.div
        initial={{ opacity: 0, y: 12, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.18 }}
        className={`relative w-full ${SIZE_CLASSES[size]} bg-obsidian-soft border border-ink/10 rounded-lg shadow-2xl max-h-[85vh] flex flex-col`}
      >
        <div className="flex items-start justify-between px-5 py-4 border-b border-ink/10">
          <div>
            <h2 className="text-sm font-medium text-ink">{title}</h2>
            {description && <p className="mt-1 text-xs text-gray-soft">{description}</p>}
          </div>
          <button type="button" onClick={onClose} className="text-gray-soft hover:text-ink transition-colors">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="overflow-y-auto p-5">{children}</div>
      </motion.div>
    </div>
  );
}
