import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import type { ShawlView, SiteSettingsView, StorySlideView } from "@/lib/sanity/types";
import { cn } from "@/lib/utils";

export type StorySlide = StorySlideView;

const DEFAULT_SLIDES: StorySlide[] = [
  {
    src: "/images/shawl-story/1.jpg",
    label: "01 · Ladakh Highlands",
    caption: "Changthangi goats grazing on the high-altitude plateau of Ladakh.",
    alt: "Hand-embroidered scene of Ladakh mountains, village homes, and Changthangi goats on raw Pashmina.",
  },
  {
    src: "/images/shawl-story/2.jpg",
    label: "02 · Sorting & Carding",
    caption: "Hands separating coarse guard hair and preparing the soft down.",
    alt: "Hand-embroidered figures of two artisans seated sorting and carding Pashmina fibre.",
  },
  {
    src: "/images/shawl-story/3.jpg",
    label: "03 · Hand Spinning",
    caption: "Spinning fine Pashmina fibre into yarn on the traditional wheel.",
    alt: "Hand-embroidered artisan spinning Pashmina yarn on a traditional spinning wheel beside a basket.",
  },
  {
    src: "/images/shawl-story/4.jpg",
    label: "04 · Preparing the Thread",
    caption: "Winding and doubling the hand-spun yarn before warping.",
    alt: "Hand-embroidered artisan winding and preparing Pashmina yarn hanks by hand.",
  },
  {
    src: "/images/shawl-story/5.jpg",
    label: "05 · At the Handloom",
    caption: "Weaving the warp pass by pass on a traditional wooden handloom.",
    alt: "Hand-embroidered weaver seated at a wooden handloom weaving the Pashmina cloth.",
  },
  {
    src: "/images/shawl-story/6.jpg",
    label: "06 · Hand Finishing",
    caption: "Carefully finishing and embroidering the woven shawl by hand.",
    alt: "Hand-embroidered artisan seated finishing and embroidering the edge of the shawl.",
  },
  {
    src: "/images/shawl-story/full-shawl.jpg",
    label: "07 · The Complete Shawl",
    caption: "Every chapter of the thread, mapped together onto one shawl.",
    alt: "Full embroidered Pashmina shawl displaying all six chapters of its making.",
  },
];

const SLIDE_DURATION_MS = 4000;

interface ShawlStorySequenceProps {
  shawl: ShawlView | null;
  slides?: StorySlideView[] | undefined;
}

/**
 * Sequential fade-in / fade-out story viewer showcasing each embroidered
 * element on the shawl in process order, ending with the uncropped full shawl.
 */
export function ShawlStorySequence({ shawl, slides: cmsSlides }: ShawlStorySequenceProps) {
  const slides =
    cmsSlides && cmsSlides.length > 0
      ? cmsSlides
      : DEFAULT_SLIDES.map((slide, idx) => {
          if (idx === DEFAULT_SLIDES.length - 1 && shawl?.mainImage?.src) {
            return {
              ...slide,
              src: shawl.mainImage.src,
              alt: shawl.mainImage.alt || slide.alt,
              caption: shawl.mainImage.caption || slide.caption,
            };
          }
          return slide;
        });

  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPlaying(false);
    }
  }, []);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setActive((prev) => (prev + 1) % slides.length);
    }, SLIDE_DURATION_MS);
    return () => window.clearInterval(timer);
  }, [playing, slides.length]);

  const current = slides[active] ?? slides[0];
  const goTo = (index: number) => {
    setActive((index + slides.length) % slides.length);
  };

  return (
    <figure className="md:col-span-8">
      <div
        role="region"
        aria-roledescription="carousel"
        aria-label="Embroidered shawl story sequence"
        className="relative aspect-[4/5] w-full max-h-[78vh] overflow-hidden border border-border bg-muted/30"
      >
        {slides.map((slide, index) => {
          const isActive = index === active;
          return (
            <img
              key={slide.src}
              src={slide.src}
              alt={slide.alt}
              aria-hidden={!isActive}
              className={cn(
                "absolute inset-0 h-full w-full object-contain p-2 transition-all duration-1000 ease-in-out md:p-4",
                isActive ? "scale-100 opacity-100" : "pointer-events-none scale-[1.03] opacity-0",
              )}
            />
          );
        })}

        {current && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate/85 via-slate/45 to-transparent px-4 pb-4 pt-12 text-paper md:px-6 md:pb-5">
            <p className="eyebrow !text-paper/80">{current.label}</p>
            <p className="mt-1 max-w-xl text-sm leading-relaxed text-paper md:text-base">
              {current.caption}
            </p>
          </div>
        )}
      </div>

      <figcaption className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5" role="tablist" aria-label="Story chapters">
          {slides.map((slide, index) => {
            const isActive = index === active;
            return (
              <button
                key={slide.label}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={slide.label}
                onClick={() => goTo(index)}
                className={cn(
                  "h-1.5 transition-all duration-300",
                  isActive ? "w-7 bg-foreground" : "w-3 bg-border hover:bg-foreground/40",
                )}
              />
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => goTo(active - 1)}
            aria-label="Previous shawl element"
            className="border border-border p-1.5 text-muted-foreground transition-colors hover:border-foreground hover:text-foreground"
          >
            <ChevronLeft size={15} />
          </button>
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? "Pause story animation" : "Play story animation"}
            className="inline-flex items-center gap-1.5 border border-border px-2.5 py-1 eyebrow transition-colors hover:border-foreground hover:text-foreground"
          >
            {playing ? <Pause size={12} /> : <Play size={12} />}
            <span>{playing ? "Pause" : "Play"}</span>
          </button>
          <button
            type="button"
            onClick={() => goTo(active + 1)}
            aria-label="Next shawl element"
            className="border border-border p-1.5 text-muted-foreground transition-colors hover:border-foreground hover:text-foreground"
          >
            <ChevronRight size={15} />
          </button>
        </div>
      </figcaption>
    </figure>
  );
}
