import { forwardRef, useState } from "react";
import { PortableText } from "@portabletext/react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Chapter } from "@/data/chapters";
import { cn } from "@/lib/utils";
import { MediaSlot } from "./MediaSlot";
import { ArtisanStory } from "./ArtisanStory";

interface Props {
  chapter: Chapter;
  active: boolean;
  index: number;
}

export const ProcessChapter = forwardRef<HTMLElement, Props>(function ProcessChapter(
  { chapter: c, active, index },
  ref,
) {
  return (
    <article
      id={c.id}
      ref={ref}
      data-index={index}
      tabIndex={-1}
      aria-labelledby={`${c.id}-title`}
      className={`scroll-mt-32 border-l py-12 pl-6 transition-colors duration-500 md:pl-8 ${active ? "border-thread" : "border-border"}`}
    >
      <p className="eyebrow">
        <span className="text-brass">{String(c.number).padStart(2, "0")}</span> · {c.kicker}
      </p>
      <h4 id={`${c.id}-title`} className="mt-3 text-3xl leading-tight md:text-4xl">
        {c.title}
      </h4>
      <p className="mt-5 leading-relaxed text-muted-foreground">{c.story}</p>
      {!c.verified && (
        <p className="mt-3 eyebrow !text-sky">Draft · to be verified with artisans</p>
      )}
      {c.locationLabel && <p className="mt-3 eyebrow">Location · {c.locationLabel}</p>}
      {c.body && (
        <div className="mt-5 space-y-3 leading-relaxed text-muted-foreground">
          <PortableText value={c.body} />
        </div>
      )}
      {c.toolsAndMaterials && c.toolsAndMaterials.length > 0 && (
        <p className="mt-4 text-sm text-muted-foreground">
          <span className="font-medium text-foreground">Tools & materials: </span>
          {c.toolsAndMaterials.join(", ")}
        </p>
      )}

      <ChapterMedia chapter={c} />

      {c.portrait && <ArtisanStory portrait={c.portrait} />}

      {c.audio && (
        <div className="mt-6 flex items-center gap-3 border-t border-border pt-4">
          {c.audio.src ? (
            <audio controls src={c.audio.src} className="w-full" aria-label={c.audio.label} />
          ) : (
            <p className="eyebrow">♪ {c.audio.label} · Replace with recording</p>
          )}
        </div>
      )}
    </article>
  );
});

function ChapterMedia({ chapter: c }: { chapter: Chapter }) {
  const [slide, setSlide] = useState(0);
  const hasCarousel = c.media.kind === "image" && !!c.media.src && !!c.secondaryMedia?.src;

  if (!hasCarousel) {
    return (
      <figure className="mt-7">
        <MediaSlot
          kind={c.media.kind}
          src={c.media.src}
          externalUrl={c.media.externalUrl}
          alt={c.media.alt}
          label={c.media.kind === "video" ? "Documentary clip" : "Documentary image"}
          className="aspect-[4/3] w-full"
        />
        <figcaption className="mt-2 text-sm text-muted-foreground">{c.caption}</figcaption>
      </figure>
    );
  }

  const slides = [
    { src: c.media.src!, alt: c.media.alt, caption: c.caption },
    {
      src: c.secondaryMedia!.src!,
      alt: c.secondaryMedia!.alt,
      caption: c.secondaryMedia!.caption ?? c.caption,
    },
  ];
  const current = slides[slide] ?? slides[0]!;

  return (
    <figure className="mt-7">
      <div
        role="region"
        aria-roledescription="carousel"
        aria-label={`${c.title} process images`}
        className="relative aspect-[4/3] w-full overflow-hidden border border-border bg-muted/20"
      >
        {slides.map((item, idx) => (
          <img
            key={item.src}
            src={item.src}
            alt={item.alt}
            aria-hidden={idx !== slide}
            className={cn(
              "absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ease-in-out",
              idx === slide ? "opacity-100" : "pointer-events-none opacity-0",
            )}
          />
        ))}
        <div className="absolute inset-x-3 bottom-3 flex items-center justify-between">
          <div className="flex items-center gap-1.5 bg-paper/85 px-2 py-1 backdrop-blur-sm">
            {slides.map((item, idx) => (
              <button
                key={item.src}
                type="button"
                aria-label={`Show image ${idx + 1} of 2`}
                aria-pressed={idx === slide}
                onClick={() => setSlide(idx)}
                className={cn(
                  "h-1.5 transition-all",
                  idx === slide ? "w-5 bg-foreground" : "w-2 bg-foreground/30 hover:bg-foreground/60",
                )}
              />
            ))}
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setSlide((s) => (s + 1) % 2)}
              aria-label="Previous process image"
              className="border border-border bg-paper/85 p-1.5 text-foreground backdrop-blur-sm transition-colors hover:bg-paper"
            >
              <ChevronLeft size={14} />
            </button>
            <button
              type="button"
              onClick={() => setSlide((s) => (s + 1) % 2)}
              aria-label="Next process image"
              className="border border-border bg-paper/85 p-1.5 text-foreground backdrop-blur-sm transition-colors hover:bg-paper"
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>
      <figcaption className="mt-2 flex items-baseline justify-between gap-4 text-sm text-muted-foreground">
        <span>{current.caption}</span>
        <span className="eyebrow shrink-0">
          {slide + 1} / {slides.length}
        </span>
      </figcaption>
    </figure>
  );
}
