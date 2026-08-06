"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { GripVertical, Upload, X } from "lucide-react";
import { toast } from "sonner";

export interface UploadedImage {
  url: string;
  alt: string;
}

interface ImageUploaderProps {
  images: UploadedImage[];
  onChange: (images: UploadedImage[]) => void;
  folder?: string;
}

/**
 * Multi-image uploader with drag-and-drop upload and drag-to-reorder among
 * already-uploaded images (plain HTML5 DnD — no external DnD library).
 */
export function ImageUploader({ images, onChange, folder = "products" }: ImageUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const uploadFiles = async (files: FileList | File[]) => {
    setUploading(true);
    const next: UploadedImage[] = [...images];
    for (const file of Array.from(files)) {
      const form = new FormData();
      form.append("file", file);
      form.append("folder", folder);
      try {
        const res = await fetch("/api/admin/upload", { method: "POST", body: form });
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          toast.error(data.error ?? `Failed to upload ${file.name}`);
          continue;
        }
        const data = (await res.json()) as { url: string };
        next.push({ url: data.url, alt: "" });
      } catch {
        toast.error(`Failed to upload ${file.name}`);
      }
    }
    onChange(next);
    setUploading(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (e.dataTransfer.files?.length) uploadFiles(e.dataTransfer.files);
  };

  const removeAt = (index: number) => {
    onChange(images.filter((_, i) => i !== index));
  };

  const reorder = (from: number, to: number) => {
    if (from === to) return;
    const next = [...images];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    onChange(next);
  };

  return (
    <div className="space-y-4">
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        className="border-2 border-dashed border-ink/15 rounded-lg p-8 text-center cursor-pointer hover:border-gold/40 transition-colors"
      >
        <Upload className="h-5 w-5 mx-auto text-gray-soft" />
        <p className="mt-2 text-sm text-gray-soft">
          {uploading ? "Uploading…" : "Drag images here, or click to browse"}
        </p>
        <p className="text-[11px] text-gray-soft/70 mt-1">JPEG, PNG, or WebP — resized and optimized automatically</p>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          className="hidden"
          onChange={(e) => e.target.files && uploadFiles(e.target.files)}
        />
      </div>

      {images.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {images.map((img, i) => (
            <div
              key={img.url}
              draggable
              onDragStart={() => setDragIndex(i)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (dragIndex !== null) reorder(dragIndex, i);
                setDragIndex(null);
              }}
              className="relative group border border-ink/10 rounded-md overflow-hidden aspect-square bg-surface"
            >
              <Image src={img.url} alt={img.alt || "Product image"} fill className="object-cover" />
              <div className="absolute top-1.5 left-1.5 bg-black/60 rounded p-1 cursor-grab">
                <GripVertical className="h-3 w-3 text-ink" />
              </div>
              <button
                type="button"
                onClick={() => removeAt(i)}
                className="absolute top-1.5 right-1.5 bg-black/60 rounded p-1 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X className="h-3 w-3 text-ink" />
              </button>
              {i === 0 && (
                <span className="absolute bottom-1.5 left-1.5 text-[10px] uppercase tracking-wide bg-gold text-obsidian px-1.5 py-0.5 rounded">
                  Primary
                </span>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
