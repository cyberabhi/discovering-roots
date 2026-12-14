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
  const images =
    c.mediaImages && c.mediaImages.length > 0
      ? c.mediaImages
      : [
          ...(c.media.kind === "image" && c.media.src
            ? [{ src: c.media.src, alt: c.media.alt, caption: c.caption }]
            : []),
          ...(c.secondaryMedia?.src
            ? [
                {
                  src: c.secondaryMedia.src,
                  alt: c.secondaryMedia.alt,
                  caption: c.secondaryMedia.caption ?? c.caption,
                },
              ]
            : []),
        ];

  if (c.media.kind === "video") {
    return (
      <div className="mt-7 space-y-6">
        <figure>
          <MediaSlot
            kind="video"
            src={c.media.src}
            externalUrl={c.media.externalUrl}
            alt={c.media.alt}
            label="Documentary clip"
            className="aspect-[4/3] w-full"
          />
          <figcaption className="mt-2 text-sm text-muted-foreground">{c.caption}</figcaption>
        </figure>
        {images.length > 0 && <ChapterImageGallery title={c.title} images={images} fallbackCaption={c.caption} />}
      </div>
    );
  }

  if (images.length >= 2) {
    return (
      <div className="mt-7">
        <ChapterImageGallery title={c.title} images={images} fallbackCaption={c.caption} />
      </div>
    );
  }

  return (
    <figure className="mt-7">
      <MediaSlot
        kind={c.media.kind}
        src={c.media.src}
        externalUrl={c.media.externalUrl}
        alt={c.media.alt}
        label="Documentary image"
        className="aspect-[4/3] w-full"
      />
      <figcaption className="mt-2 text-sm text-muted-foreground">{c.caption}</figcaption>
    </figure>
  );
}

function ChapterImageGallery({
  title,
  images,
  fallbackCaption,
}: {
  title: string;
  images: { src: string; alt: string; caption?: string | undefined; credit?: string | undefined }[];
  fallbackCaption: string;
}) {
  const [slide, setSlide] = useState(0);
  if (images.length === 1) {
    const img = images[0]!;
    return (
      <figure>
        <MediaSlot
          kind="image"
          src={img.src}
          alt={img.alt}
          label="Documentary image"
          className="aspect-[4/3] w-full"
        />
        <figcaption className="mt-2 text-sm text-muted-foreground">
          {img.caption ?? fallbackCaption}
        </figcaption>
      </figure>
    );
  }

  const count = images.length;
  const current = images[slide % count] ?? images[0]!;

  return (
    <figure>
      <div
        role="region"
        aria-roledescription="carousel"
        aria-label={`${title} process images`}
        className="relative aspect-[4/3] w-full overflow-hidden border border-border bg-muted/20"
      >
        {images.map((item, idx) => (
          <img
            key={item.src}
            src={item.src}
            alt={item.alt}
            aria-hidden={idx !== slide % count}
            className={cn(
              "absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ease-in-out",
              idx === slide % count ? "opacity-100" : "pointer-events-none opacity-0",
            )}
          />
        ))}
        <div className="absolute inset-x-3 bottom-3 flex items-center justify-between">
          <div className="flex items-center gap-1.5 bg-paper/85 px-2 py-1 backdrop-blur-sm">
            {images.map((item, idx) => (
              <button
                key={item.src}
                type="button"
                aria-label={`Show image ${idx + 1} of ${count}`}
                aria-pressed={idx === slide % count}
                onClick={() => setSlide(idx)}
                className={cn(
                  "h-1.5 transition-all",
                  idx === slide % count
                    ? "w-5 bg-foreground"
                    : "w-2 bg-foreground/30 hover:bg-foreground/60",
                )}
              />
            ))}
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setSlide((s) => (s - 1 + count) % count)}
              aria-label="Previous process image"
              className="border border-border bg-paper/85 p-1.5 text-foreground backdrop-blur-sm transition-colors hover:bg-paper"
            >
              <ChevronLeft size={14} />
            </button>
            <button
              type="button"
              onClick={() => setSlide((s) => (s + 1) % count)}
              aria-label="Next process image"
              className="border border-border bg-paper/85 p-1.5 text-foreground backdrop-blur-sm transition-colors hover:bg-paper"
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>
      <figcaption className="mt-2 flex items-baseline justify-between gap-4 text-sm text-muted-foreground">
        <span>{current.caption ?? fallbackCaption}</span>
        <span className="eyebrow shrink-0">
          {(slide % count) + 1} / {count}
        </span>
      </figcaption>
    </figure>
  );
}
