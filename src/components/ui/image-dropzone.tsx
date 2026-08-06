"use client";

import { useCallback, useRef, useState, type DragEvent } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

interface ImageDropzoneProps {
  value: string | null;
  onChange: (dataUrl: string | null) => void;
  className?: string;
  label?: string;
  hint?: string;
}

export function ImageDropzone({
  value,
  onChange,
  className,
  label = "Upload your outfit",
  hint = "Drag & drop an image, or click to browse",
}: ImageDropzoneProps) {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const readFile = useCallback(
    (file?: File) => {
      if (!file || !file.type.startsWith("image/")) return;
      const reader = new FileReader();
      reader.onload = () => onChange(reader.result as string);
      reader.readAsDataURL(file);
    },
    [onChange]
  );

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    readFile(e.dataTransfer.files?.[0]);
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") inputRef.current?.click();
      }}
      className={cn(
        "relative flex flex-col items-center justify-center gap-4 border border-dashed cursor-pointer transition-colors duration-300 aspect-[4/5] sm:aspect-square overflow-hidden",
        dragging ? "border-gold bg-gold/[0.04]" : "border-ink/20 hover:border-ink/40",
        className
      )}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="sr-only"
        onChange={(e) => readFile(e.target.files?.[0])}
      />

      {value ? (
        <>
          <Image
            src={value}
            alt="Uploaded outfit"
            fill
            className="object-cover"
            unoptimized
          />
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onChange(null);
            }}
            className="absolute top-4 right-4 z-10 h-8 w-8 flex items-center justify-center border border-ink/30 bg-obsidian/80 text-ink hover:border-gold hover:text-gold transition-colors"
            aria-label="Remove image"
          >
            &times;
          </button>
        </>
      ) : (
        <div className="flex flex-col items-center gap-4 px-8 text-center">
          <span className="h-12 w-12 rounded-full border border-ink/20 flex items-center justify-center text-gold text-xl">
            +
          </span>
          <div>
            <p className="text-sm uppercase tracking-luxury text-ink">{label}</p>
            <p className="mt-2 text-xs text-gray-soft">{hint}</p>
          </div>
        </div>
      )}
    </div>
  );
}
