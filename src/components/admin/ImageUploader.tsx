"use client";

import { useRef, useState, useCallback } from "react";
import Image from "next/image";
import { Upload, X, GripVertical, Loader2, ImageIcon } from "lucide-react";

interface ImageUploaderProps {
  images: string[];
  onChange: (images: string[]) => void;
}

export default function ImageUploader({ images, onChange }: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [draggingOver, setDraggingOver] = useState(false);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dropIndex, setDropIndex] = useState<number | null>(null);

  async function uploadFiles(files: FileList | File[]) {
    setError("");
    setUploading(true);
    const fd = new FormData();
    Array.from(files).forEach((f) => fd.append("files", f));
    try {
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Upload failed");
      onChange([...images, ...data.urls]);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  function handleFiles(files: FileList | null) {
    if (!files || !files.length) return;
    uploadFiles(files);
  }

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDraggingOver(false);
      if (e.dataTransfer.files?.length) {
        uploadFiles(e.dataTransfer.files);
      }
    },
    [images]
  );

  function remove(idx: number) {
    onChange(images.filter((_, i) => i !== idx));
  }

  // Drag-to-reorder
  function handleDragStart(idx: number) {
    setDragIndex(idx);
  }
  function handleDragEnter(idx: number) {
    setDropIndex(idx);
  }
  function handleDragEnd() {
    if (dragIndex !== null && dropIndex !== null && dragIndex !== dropIndex) {
      const next = [...images];
      const [moved] = next.splice(dragIndex, 1);
      next.splice(dropIndex, 0, moved);
      onChange(next);
    }
    setDragIndex(null);
    setDropIndex(null);
  }

  return (
    <div className="space-y-3">
      {/* Drop zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDraggingOver(true); }}
        onDragLeave={() => setDraggingOver(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        className={`relative flex flex-col items-center justify-center gap-3 border-2 border-dashed rounded-xl p-8 cursor-pointer transition-colors ${
          draggingOver
            ? "border-[#0a1e3f] bg-[#0a1e3f]/5"
            : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
        {uploading ? (
          <Loader2 className="w-8 h-8 text-[#0a1e3f] animate-spin" />
        ) : (
          <Upload className="w-8 h-8 text-gray-300" />
        )}
        <div className="text-center">
          <p className="text-sm font-medium text-gray-700">
            {uploading ? "Uploading…" : "Click to upload or drag & drop"}
          </p>
          <p className="text-xs text-gray-400 mt-0.5">JPEG, PNG, WebP, GIF — max 10 MB each</p>
        </div>
      </div>

      {error && (
        <p className="text-red-600 text-xs bg-red-50 border border-red-100 rounded-lg px-3 py-2">
          {error}
        </p>
      )}

      {/* Preview grid */}
      {images.length > 0 && (
        <div className="grid grid-cols-3 gap-3">
          {images.map((src, idx) => (
            <div
              key={src + idx}
              draggable
              onDragStart={() => handleDragStart(idx)}
              onDragEnter={() => handleDragEnter(idx)}
              onDragEnd={handleDragEnd}
              className={`relative group rounded-lg overflow-hidden border-2 transition-all ${
                dragIndex === idx
                  ? "opacity-40 scale-95 border-[#0a1e3f]"
                  : dropIndex === idx && dragIndex !== null
                  ? "border-[#c9a84c] scale-105"
                  : "border-transparent"
              }`}
              style={{ aspectRatio: "4/3" }}
            >
              {/* Image */}
              <div className="relative w-full h-full bg-gray-100">
                <Image
                  src={src}
                  alt={`Image ${idx + 1}`}
                  fill
                  className="object-cover"
                  unoptimized={src.startsWith("/uploads/")}
                  sizes="200px"
                />
              </div>

              {/* Drag handle */}
              <div className="absolute top-1.5 left-1.5 p-1 rounded bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity cursor-grab active:cursor-grabbing">
                <GripVertical className="w-3 h-3 text-white" />
              </div>

              {/* Order badge */}
              {idx === 0 && (
                <div className="absolute bottom-1.5 left-1.5 px-1.5 py-0.5 rounded bg-[#c9a84c] text-[9px] font-bold text-white uppercase tracking-wide">
                  Cover
                </div>
              )}

              {/* Remove button */}
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); remove(idx); }}
                className="absolute top-1.5 right-1.5 p-1 rounded-full bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500"
              >
                <X className="w-3 h-3 text-white" />
              </button>
            </div>
          ))}

          {/* Add more tile */}
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-gray-200 hover:border-gray-300 hover:bg-gray-50 transition-colors"
            style={{ aspectRatio: "4/3" }}
          >
            <ImageIcon className="w-5 h-5 text-gray-300" />
            <span className="text-xs text-gray-400">Add more</span>
          </button>
        </div>
      )}

      {images.length > 1 && (
        <p className="text-xs text-gray-400">Drag thumbnails to reorder. First image is the cover.</p>
      )}
    </div>
  );
}
