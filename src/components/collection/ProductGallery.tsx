import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from "lucide-react";
import type { CatalogueImage } from "@/data/catalogue";
import { cn } from "@/lib/utils";

interface ProductGalleryProps {
  title: string;
  images: CatalogueImage[];
}

export function ProductGallery({ title, images }: ProductGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [magnified, setMagnified] = useState(false);

  const safeImages = images.length > 0 ? images : [];
  const active = safeImages[selectedIndex] ?? safeImages[0];

  const stepImage = useCallback(
    (delta: -1 | 1) => {
      if (safeImages.length <= 1) return;
      setSelectedIndex((prev) => (prev + delta + safeImages.length) % safeImages.length);
      setMagnified(false);
    },
    [safeImages.length],
  );

  useEffect(() => {
    if (!zoomOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setZoomOpen(false);
        setMagnified(false);
      } else if (event.key === "ArrowLeft") {
        stepImage(-1);
      } else if (event.key === "ArrowRight") {
        stepImage(1);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [zoomOpen, stepImage]);

  if (!active) return null;

  return (
    <div className="space-y-4">
      <figure className="relative overflow-hidden border border-border bg-cashmere/45">
        <button
          type="button"
          onClick={() => setZoomOpen(true)}
          aria-label={`Zoom photograph: ${active.caption}`}
          className="group relative block aspect-[4/5] w-full overflow-hidden text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4"
        >
          <img
            src={active.src}
            alt={active.alt}
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          />
          <span className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 border border-paper/40 bg-slate/80 px-3 py-1.5 eyebrow !text-paper backdrop-blur-sm">
            <ZoomIn size={13} aria-hidden />
            <span>Inspect weave</span>
          </span>
        </button>
        <figcaption className="border-t border-border bg-paper/70 px-4 py-2.5 eyebrow text-muted-foreground">
          {active.caption}
        </figcaption>
      </figure>

      {safeImages.length > 1 && (
        <div
          role="group"
          aria-label={`${title} views`}
          className="grid grid-cols-4 gap-2.5 sm:gap-3"
        >
          {safeImages.map((image, idx) => {
            const isSelected = idx === selectedIndex;
            return (
              <button
                key={image.src}
                type="button"
                onClick={() => {
                  setSelectedIndex(idx);
                  setMagnified(false);
                }}
                aria-pressed={isSelected}
                aria-label={`View ${idx + 1}: ${image.caption}`}
                className={cn(
                  "overflow-hidden border transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2",
                  isSelected
                    ? "border-slate ring-1 ring-slate"
                    : "border-border opacity-75 hover:opacity-100",
                )}
              >
                <img
                  src={image.src}
                  alt={image.alt}
                  loading="lazy"
                  className="aspect-square w-full object-cover"
                />
              </button>
            );
          })}
        </div>
      )}

      {zoomOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${title} — enlarged view`}
          onClick={() => {
            setZoomOpen(false);
            setMagnified(false);
          }}
          className="fixed inset-0 z-[70] flex flex-col bg-slate/95 text-paper backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex items-center justify-between border-b border-paper/15 px-5 py-3.5 md:px-8"
          >
            <p className="eyebrow !text-paper/80">
              {title} · Plate {selectedIndex + 1} of {safeImages.length}
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setMagnified((m) => !m)}
                aria-label={magnified ? "Reset zoom" : "Zoom in closer"}
                className="inline-flex items-center gap-1.5 border border-paper/25 px-3 py-1.5 eyebrow !text-paper hover:border-paper"
              >
                {magnified ? <ZoomOut size={14} /> : <ZoomIn size={14} />}
                <span>{magnified ? "Fit" : "2× Zoom"}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setZoomOpen(false);
                  setMagnified(false);
                }}
                aria-label="Close enlarged view"
                className="border border-paper/25 p-2 text-paper hover:border-paper"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          <div
            onClick={(e) => e.stopPropagation()}
            className="relative flex flex-1 items-center justify-center overflow-auto p-4 md:p-8"
          >
            {safeImages.length > 1 && (
              <button
                type="button"
                onClick={() => stepImage(-1)}
                aria-label="Previous photograph"
                className="absolute left-4 top-1/2 z-10 -translate-y-1/2 border border-paper/25 bg-slate/70 p-2.5 text-paper hover:border-paper"
              >
                <ChevronLeft size={20} />
              </button>
            )}
            <img
              src={active.src}
              alt={active.alt}
              onClick={() => setMagnified((m) => !m)}
              className={cn(
                "max-h-[78vh] w-auto cursor-zoom-in object-contain transition-transform duration-300",
                magnified && "max-h-none scale-150 cursor-zoom-out",
              )}
            />
            {safeImages.length > 1 && (
              <button
                type="button"
                onClick={() => stepImage(1)}
                aria-label="Next photograph"
                className="absolute right-4 top-1/2 z-10 -translate-y-1/2 border border-paper/25 bg-slate/70 p-2.5 text-paper hover:border-paper"
              >
                <ChevronRight size={20} />
              </button>
            )}
          </div>

          <div className="border-t border-paper/15 px-5 py-3 text-center text-xs text-paper/80">
            {active.caption}
          </div>
        </div>
      )}
    </div>
  );
}
