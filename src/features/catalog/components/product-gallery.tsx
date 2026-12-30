"use client";

import { X, ZoomIn } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import { useState } from "react";

interface GalleryImage {
  id: string;
  url: string;
  altEn: string;
  altAr: string;
}

export function ProductGallery({
  images,
  fallbackName,
}: {
  images: GalleryImage[];
  fallbackName: string;
}) {
  const locale = useLocale() === "ar" ? "ar" : "en";
  const t = useTranslations("product");
  const [activeIdx, setActiveIdx] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);

  const active = images[activeIdx];
  const alt = active
    ? locale === "ar"
      ? active.altAr
      : active.altEn
    : fallbackName;

  return (
    <div className="space-y-4">
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-sm border border-border bg-sand-light">
        {active ? (
          <button
            type="button"
            onClick={() => setZoomOpen(true)}
            aria-label={t("zoomHint")}
            className="group relative block h-full w-full cursor-zoom-in"
          >
            <Image
              src={active.url}
              alt={alt}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <span className="absolute bottom-3 end-3 inline-flex items-center gap-1.5 rounded-sm bg-warm-white/90 px-2.5 py-1 text-[11px] font-medium text-espresso shadow-sm">
              <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
              {t("zoomHint")}
            </span>
          </button>
        ) : (
          <div className="flex h-full items-center justify-center p-8 text-center font-serif text-3xl text-espresso/60">
            {fallbackName}
          </div>
        )}
      </div>

      {images.length > 1 ? (
        <div className="grid grid-cols-5 gap-3">
          {images.map((img, idx) => (
            <button
              key={img.id}
              type="button"
              onClick={() => setActiveIdx(idx)}
              className={`relative aspect-[4/5] overflow-hidden rounded-sm border transition-colors ${
                idx === activeIdx
                  ? "border-espresso"
                  : "border-border opacity-75 hover:opacity-100"
              }`}
            >
              <Image
                src={img.url}
                alt={locale === "ar" ? img.altAr : img.altEn}
                fill
                sizes="100px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      ) : null}

      {zoomOpen && active ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-espresso/90 p-4"
          role="dialog"
          aria-modal="true"
        >
          <button
            type="button"
            onClick={() => setZoomOpen(false)}
            aria-label={t("closeZoom")}
            className="absolute end-5 top-5 inline-flex h-10 w-10 items-center justify-center rounded-full bg-warm-white text-espresso hover:bg-sand"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
          <div className="relative h-[85vh] w-full max-w-4xl">
            <Image
              src={active.url}
              alt={alt}
              fill
              sizes="100vw"
              className="object-contain"
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}
