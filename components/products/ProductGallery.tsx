"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { cn } from "@/lib/utils/cn";

interface ProductGalleryProps {
  productName: string;
  brand: string;
  mainImage: string;
  additionalImages: string[];
}

export function ProductGallery({
  productName,
  brand,
  mainImage,
  additionalImages,
}: ProductGalleryProps) {
  const images = [mainImage, ...additionalImages.slice(0, 3)].filter(Boolean);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const activeImage = images[selectedIndex] ?? images[0];

  useEffect(() => {
    if (!lightboxOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLightboxOpen(false);
      } else if (e.key === "ArrowRight" && images.length > 1) {
        setSelectedIndex((prev) => (prev + 1) % images.length);
      } else if (e.key === "ArrowLeft" && images.length > 1) {
        setSelectedIndex((prev) => (prev - 1 + images.length) % images.length);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [lightboxOpen, images.length]);

  return (
    <div className="space-y-4">
      {/* Main Display Frame */}
      <div className="group relative aspect-[4/3] overflow-hidden rounded-sm border border-[#E5E0D8] bg-white">
        {activeImage && (
          <Image
            src={activeImage}
            alt={`${brand} ${productName} - view ${selectedIndex + 1}`}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-contain p-4"
          />
        )}

        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          aria-label="Open full-size image lightbox"
          className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-sm border border-[#D8D2C8] bg-white/95 px-3 py-1.5 text-xs font-medium text-[#161513] shadow-sm transition-colors hover:border-[#997447]"
        >
          <Expand className="h-3.5 w-3.5" />
          <span>Zoom</span>
        </button>
      </div>

      {/* Thumbnails (up to 4 total images) */}
      {images.length > 1 && (
        <div className="grid grid-cols-4 gap-3">
          {images.map((src, index) => (
            <button
              key={`${src}-${index}`}
              type="button"
              onClick={() => setSelectedIndex(index)}
              aria-label={`View image ${index + 1}`}
              aria-current={selectedIndex === index}
              className={cn(
                "relative aspect-[4/3] overflow-hidden rounded-sm border bg-white transition-all",
                selectedIndex === index
                  ? "border-[#997447] ring-1 ring-[#997447]"
                  : "border-[#E5E0D8] opacity-80 hover:opacity-100"
              )}
            >
              <Image
                src={src}
                alt={`${productName} thumbnail ${index + 1}`}
                fill
                sizes="120px"
                className="object-contain p-1.5"
              />
            </button>
          ))}
        </div>
      )}

      {/* Lightbox Modal */}
      {lightboxOpen && activeImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`${productName} image lightbox`}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="Close lightbox"
            className="absolute right-5 top-5 rounded-sm border border-white/20 bg-black/50 p-2 text-white hover:bg-white/10"
          >
            <X className="h-5 w-5" />
          </button>

          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={() =>
                  setSelectedIndex(
                    (prev) => (prev - 1 + images.length) % images.length
                  )
                }
                aria-label="Previous image"
                className="absolute left-4 top-1/2 -translate-y-1/2 rounded-sm border border-white/20 bg-black/50 p-2.5 text-white hover:bg-white/10"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setSelectedIndex((prev) => (prev + 1) % images.length)
                }
                aria-label="Next image"
                className="absolute right-4 top-1/2 -translate-y-1/2 rounded-sm border border-white/20 bg-black/50 p-2.5 text-white hover:bg-white/10"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}

          <div className="relative h-[80vh] w-full max-w-5xl">
            <Image
              src={activeImage}
              alt={`${brand} ${productName}`}
              fill
              sizes="100vw"
              className="object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}
