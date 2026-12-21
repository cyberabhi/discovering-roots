import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight, Pause, Play, X } from "lucide-react";
import {
  COLLECTION_CATEGORIES,
  type AvailabilityFilter,
  type CollectionCategory,
} from "@/data/catalogue";
import { chapters, type Chapter } from "@/data/chapters";
import {
  applyShawlFilters,
  extractFilterOptions,
  pickInitialCategory,
} from "@/lib/collection-filters";
import { formatInr } from "@/lib/format";
import type {
  ArtisanView,
  HomepageShawlCard,
  ShawlView,
  SiteSettingsView,
} from "@/lib/sanity/types";
import { cn } from "@/lib/utils";
import { MediaSlot } from "./MediaSlot";

export function OriginSection({
  origin,
}: {
  origin?: SiteSettingsView["originSection"];
} = {}) {
  return (
    <section id="origin" aria-labelledby="origin-title" className="weave border-t border-border">
      <div className="mx-auto grid max-w-[1440px] gap-10 px-5 py-12 md:grid-cols-12 md:px-10 md:py-16">
        <div className="md:col-span-5">
          <p className="eyebrow">{origin?.eyebrow ?? "Where the story begins"}</p>
          <h2 id="origin-title" className="mt-4 text-4xl leading-tight md:text-5xl">
            {origin?.heading ?? "A rare softness, shaped by life on the high plateau."}
          </h2>
        </div>
        <div className="space-y-5 leading-relaxed text-muted-foreground md:col-span-6 md:col-start-7">
          <p>
            {origin?.paragraphOne ??
              "Long before a Pashmina rests on your shoulders, its story begins on the Changthang plateau. In the high-altitude cold, Changthangi goats grow a fine undercoat, carefully combed by pastoral communities during the seasonal moult."}
          </p>
          <p>
            {origin?.paragraphTwo ??
              "That delicate fibre is the first chapter of a shawl to be treasured—and a way to feel closer to the place and people behind it."}
          </p>
        </div>
      </div>
    </section>
  );
}

interface ArtisanCardData {
  key: string;
  src?: string | undefined;
  alt: string;
  eyebrow: string;
  name: string;
  craftRole?: string | undefined;
  location?: string | undefined;
  biography?: string | undefined;
  personalStory?: string | undefined;
  voice?: string | undefined;
  credit?: string | undefined;
}

function splitNameAndRole(combined: string): { name: string; craftRole?: string } {
  const parts = combined.split(" — ");
  if (parts.length >= 2) {
    return { name: parts[0]!.trim(), craftRole: parts.slice(1).join(" — ").trim() };
  }
  return { name: combined };
}

export function ArtisansSection({
  chapters: contentChapters,
  artisans: cmsArtisans = [],
  previewMode = false,
}: {
  chapters: Chapter[];
  artisans?: ArtisanView[] | undefined;
  previewMode?: boolean;
}) {
  const artisanByCombinedRole = new Map<string, ArtisanView>();
  for (const a of cmsArtisans) {
    artisanByCombinedRole.set(a.role, a);
  }

  const chapterCards: ArtisanCardData[] = contentChapters
    .filter((chapter) => chapter.portrait)
    .map((c) => {
      const matched = artisanByCombinedRole.get(c.portrait!.role);
      const parsed = splitNameAndRole(c.portrait!.role);
      return {
        key: c.id,
        src: c.portrait!.src,
        alt: c.portrait!.alt,
        eyebrow: `Ch. ${String(c.number).padStart(2, "0")} · ${c.kicker}`,
        name: matched?.name ?? parsed.name,
        craftRole: matched?.craftRole ?? parsed.craftRole,
        location: matched?.location,
        biography: matched?.biography,
        personalStory: matched?.personalStory,
        voice: c.portrait!.voice ?? matched?.voice,
        credit: c.portrait!.credit ?? matched?.credit,
      };
    });

  const seenRoles = new Set(contentChapters.filter((c) => c.portrait).map((c) => c.portrait!.role));
  const standaloneCards: ArtisanCardData[] = cmsArtisans
    .filter((a) => !seenRoles.has(a.role))
    .map((a) => {
      const parsed = splitNameAndRole(a.role);
      return {
        key: a.id,
        src: a.src,
        alt: a.alt,
        eyebrow: a.craftRole ?? "Artisan Story",
        name: a.name ?? parsed.name,
        craftRole: a.craftRole ?? parsed.craftRole,
        location: a.location,
        biography: a.biography,
        personalStory: a.personalStory,
        voice: a.voice,
        credit: a.credit,
      };
    });

  const cmsCards = [...chapterCards, ...standaloneCards];
  const people: ArtisanCardData[] =
    cmsCards.length > 0
      ? cmsCards
      : previewMode
        ? []
        : chapters
            .filter((chapter) => chapter.portrait)
            .map((c) => {
              const parsed = splitNameAndRole(c.portrait!.role);
              return {
                key: c.id,
                src: c.portrait!.src,
                alt: c.portrait!.alt,
                eyebrow: `Ch. ${String(c.number).padStart(2, "0")} · ${c.kicker}`,
                name: parsed.name,
                craftRole: parsed.craftRole,
                voice: c.portrait!.voice,
              };
            });

  const trackRef = useRef<HTMLDivElement>(null);
  const manualScrollUntilRef = useRef(0);
  const [playing, setPlaying] = useState(true);
  const [pausedByInteraction, setPausedByInteraction] = useState(false);
  const [activeArtisan, setActiveArtisan] = useState<ArtisanCardData | null>(null);

  const shouldLoop = people.length > 1;
  const displayItems = shouldLoop ? [...people, ...people] : people;

  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setPlaying(false);
    }
  }, []);

  useEffect(() => {
    if (!shouldLoop || !playing || pausedByInteraction || activeArtisan) return;
    const el = trackRef.current;
    if (!el) return;

    let rafId = 0;
    let lastTime = performance.now();
    const speedPxPerSec = 42;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      if (now >= manualScrollUntilRef.current) {
        el.scrollLeft += speedPxPerSec * dt;
        const half = el.scrollWidth / 2;
        if (half > 0 && el.scrollLeft >= half) {
          el.scrollLeft -= half;
        }
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [shouldLoop, playing, pausedByInteraction, activeArtisan]);

  useEffect(() => {
    if (!activeArtisan) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveArtisan(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeArtisan]);

  const scrollByCard = (direction: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    const step = Math.max(280, Math.round(el.clientWidth * 0.65));
    const half = el.scrollWidth / 2;
    if (shouldLoop && half > 0) {
      if (direction === -1 && el.scrollLeft < step) {
        el.scrollLeft += half;
      } else if (direction === 1 && el.scrollLeft + el.clientWidth + step >= el.scrollWidth) {
        el.scrollLeft -= half;
      }
    }
    manualScrollUntilRef.current = performance.now() + 700;
    el.scrollBy({ left: direction * step, behavior: "smooth" });
  };

  return (
    <section id="artisans" aria-labelledby="artisans-title" className="border-t border-border">
      <div className="mx-auto max-w-[1440px] px-5 py-12 md:px-10 md:py-16">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="eyebrow">The Artisans</p>
            <h2 id="artisans-title" className="mt-4 max-w-2xl text-4xl leading-tight md:text-5xl">
              Every chapter has hands, and every pair of hands a name.
            </h2>
            <p className="mt-5 max-w-xl text-muted-foreground">
              Names, portraits and stories appear only with each person's informed consent.
            </p>
          </div>

          {people.length > 1 && (
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => scrollByCard(-1)}
                aria-label="Scroll artisans left"
                className="border border-border p-2 text-muted-foreground transition-colors hover:border-foreground hover:text-foreground"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                onClick={() => setPlaying((p) => !p)}
                aria-label={playing ? "Pause artisan carousel" : "Play artisan carousel"}
                className="inline-flex items-center gap-1.5 border border-border px-3 py-2 eyebrow transition-colors hover:border-foreground hover:text-foreground"
              >
                {playing ? <Pause size={12} /> : <Play size={12} />}
                <span>{playing ? "Pause" : "Play"}</span>
              </button>
              <button
                type="button"
                onClick={() => scrollByCard(1)}
                aria-label="Scroll artisans right"
                className="border border-border p-2 text-muted-foreground transition-colors hover:border-foreground hover:text-foreground"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          )}
        </div>

        {previewMode && people.length === 0 && (
          <p role="status" className="mt-5 max-w-xl text-sm text-muted-foreground">
            No consented artisan profiles are included in these drafts.
          </p>
        )}

        {people.length > 0 && (
          <div
            ref={trackRef}
            role="region"
            aria-roledescription="carousel"
            aria-label="Artisans carousel"
            onMouseEnter={() => setPausedByInteraction(true)}
            onMouseLeave={() => setPausedByInteraction(false)}
            onFocusCapture={() => setPausedByInteraction(true)}
            onBlurCapture={() => setPausedByInteraction(false)}
            className="mt-8 flex gap-6 overflow-x-auto pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {displayItems.map((person, index) => {
              const isDuplicate = shouldLoop && index >= people.length;
              const hasDetails = Boolean(person.biography || person.personalStory || person.voice);
              return (
                <div
                  key={`${person.key}-${index}`}
                  aria-hidden={isDuplicate}
                  className="group w-[52vw] shrink-0 sm:w-[32vw] md:w-[22vw] lg:w-[16.5%]"
                >
                  <button
                    type="button"
                    tabIndex={isDuplicate ? -1 : 0}
                    onClick={() => setActiveArtisan(person)}
                    className="w-full text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4"
                  >
                    <div className="overflow-hidden border border-border bg-muted/20">
                      <MediaSlot
                        kind="portrait"
                        src={person.src}
                        alt={person.alt}
                        label="Portrait"
                        className="aspect-[3/4] w-full transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                      />
                    </div>
                    <p className="mt-4 eyebrow text-muted-foreground">{person.eyebrow}</p>
                    <h3 className="mt-1 font-display text-xl leading-snug text-foreground">
                      {person.name}
                    </h3>
                    {(person.craftRole || person.location) && (
                      <p className="mt-1 text-sm text-muted-foreground">
                        {[person.craftRole, person.location].filter(Boolean).join(" · ")}
                      </p>
                    )}
                    {hasDetails && (
                      <span className="mt-3 inline-block eyebrow underline underline-offset-4 opacity-75 transition-opacity group-hover:opacity-100">
                        Read story →
                      </span>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {activeArtisan && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="artisan-modal-name"
          onClick={() => setActiveArtisan(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate/70 p-4 backdrop-blur-sm md:p-8"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto border border-border bg-paper p-6 shadow-2xl md:p-10"
          >
            <button
              type="button"
              onClick={() => setActiveArtisan(null)}
              aria-label="Close artisan story"
              className="absolute right-4 top-4 border border-border p-2 text-muted-foreground transition-colors hover:border-foreground hover:text-foreground"
            >
              <X size={18} />
            </button>
            <div className="grid gap-8 md:grid-cols-12">
              <div className="md:col-span-5">
                <MediaSlot
                  kind="portrait"
                  src={activeArtisan.src}
                  alt={activeArtisan.alt}
                  label="Portrait"
                  className="aspect-[3/4] w-full border border-border"
                />
                {activeArtisan.credit && (
                  <p className="mt-2 eyebrow text-muted-foreground">
                    Credit · {activeArtisan.credit}
                  </p>
                )}
              </div>
              <div className="md:col-span-7 md:pr-6">
                <p className="eyebrow">{activeArtisan.eyebrow}</p>
                <h3 id="artisan-modal-name" className="mt-2 font-display text-3xl md:text-4xl">
                  {activeArtisan.name}
                </h3>
                {(activeArtisan.craftRole || activeArtisan.location) && (
                  <p className="mt-2 text-sm text-muted-foreground">
                    {[activeArtisan.craftRole, activeArtisan.location].filter(Boolean).join(" · ")}
                  </p>
                )}
                {activeArtisan.voice && (
                  <blockquote className="mt-6 border-l-2 border-thread pl-4 font-display text-xl italic leading-relaxed">
                    “{activeArtisan.voice}”
                  </blockquote>
                )}
                {activeArtisan.biography && (
                  <p className="mt-5 leading-relaxed text-muted-foreground">
                    {activeArtisan.biography}
                  </p>
                )}
                {activeArtisan.personalStory && (
                  <p className="mt-4 leading-relaxed text-muted-foreground">
                    {activeArtisan.personalStory}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

const EMPTY_COLLECTION_SHAWLS: HomepageShawlCard[] = [];

export function ShawlDetailGallery({
  shawl,
  collectionShawls = EMPTY_COLLECTION_SHAWLS,
  previewMode = false,
}: {
  shawl: ShawlView | null;
  collectionShawls?: HomepageShawlCard[] | undefined;
  previewMode?: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  const filterableShawls = useMemo(
    () =>
      collectionShawls.map((item) => ({
        ...item,
        dimensionsText: item.dimensions,
      })),
    [collectionShawls],
  );
  const [activeCategory, setActiveCategory] = useState<CollectionCategory>(() =>
    pickInitialCategory(
      collectionShawls.map((item) => ({
        category: item.category,
        availabilityStatus: item.availabilityStatus,
        colors: item.colors,
        dimensionsText: item.dimensions,
      })),
    ),
  );
  const [availabilityFilter, setAvailabilityFilter] = useState<AvailabilityFilter>("all");
  const [sizeFilter, setSizeFilter] = useState("all");
  const [colorFilter, setColorFilter] = useState("all");
  const [randomOffsets, setRandomOffsets] = useState<Record<CollectionCategory, number>>({
    "traditional-choices": 0,
    masterworks: 0,
    "collectors-pieces": 0,
  });

  useEffect(() => {
    if (collectionShawls.length === 0) return;
    const next: Record<CollectionCategory, number> = {
      "traditional-choices": 0,
      masterworks: 0,
      "collectors-pieces": 0,
    };
    for (const category of COLLECTION_CATEGORIES) {
      const candidates = collectionShawls.filter(
        (item) => item.category === category.key && Boolean(item.mainImage?.src),
      );
      if (candidates.length > 1) {
        next[category.key] = Math.floor(Math.random() * candidates.length);
      }
    }
    setRandomOffsets(next);
  }, [collectionShawls]);

  const detailLabels = [
    ["Fringe detail", "Placeholder for macro of hand-finished fringe"],
    ["Embroidery macro", "Placeholder for macro of hand embroidery"],
    ["Weave texture", "Placeholder for tactile weave texture crop"],
  ] as const;

  const hasPublishedCollection = collectionShawls.length > 0;

  const categoryCounts = useMemo(() => {
    const counts: Record<CollectionCategory, number> = {
      "traditional-choices": 0,
      masterworks: 0,
      "collectors-pieces": 0,
    };
    for (const item of filterableShawls) {
      counts[item.category] += 1;
    }
    return counts;
  }, [filterableShawls]);

  const filterOptions = useMemo(
    () => extractFilterOptions(filterableShawls, activeCategory),
    [filterableShawls, activeCategory],
  );

  const filteredCategoryShawls = useMemo(
    () =>
      applyShawlFilters(filterableShawls, {
        category: activeCategory,
        size: sizeFilter,
        color: colorFilter,
        availability: availabilityFilter,
      }),
    [filterableShawls, activeCategory, sizeFilter, colorFilter, availabilityFilter],
  );

  const activeCategoryMeta = COLLECTION_CATEGORIES.find((c) => c.key === activeCategory);
  const visibleShawls = expanded ? filteredCategoryShawls : filteredCategoryShawls.slice(0, 4);
  const hasMoreInline = filteredCategoryShawls.length > 4;
  const hasActiveFilters =
    availabilityFilter !== "all" || sizeFilter !== "all" || colorFilter !== "all";

  const handleSelectCategory = (category: CollectionCategory) => {
    setActiveCategory(category);
    setAvailabilityFilter("all");
    setSizeFilter("all");
    setColorFilter("all");
    setExpanded(false);
  };

  if (hasPublishedCollection) {
    return (
      <section
        id="authenticity"
        aria-labelledby="shawl-title"
        className="border-t border-border bg-cashmere/40"
      >
        <div className="mx-auto max-w-[1440px] px-5 py-12 md:px-10 md:py-16">
          <div className="grid gap-8 md:grid-cols-12 md:items-end">
            <div className="md:col-span-6">
              <p className="eyebrow text-maroon">Collection</p>
              <h2 id="shawl-title" className="mt-4 text-4xl leading-tight md:text-5xl">
                Authentic Pashmina, woven one piece at a time.
              </h2>
            </div>
            <div className="md:col-span-5 md:col-start-8">
              <p className="leading-relaxed text-muted-foreground">
                {activeCategoryMeta?.description ??
                  shawl?.provenance ??
                  shawl?.description ??
                  "Each shawl is hand-spun, handwoven, and issued as a single verified edition with documented craft provenance."}
              </p>
            </div>
          </div>

          <div
            role="tablist"
            aria-label="Collection categories"
            className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3 md:gap-4"
          >
            {COLLECTION_CATEGORIES.map((category) => {
              const selected = activeCategory === category.key;
              const categoryItems = filterableShawls.filter(
                (item) => item.category === category.key && Boolean(item.mainImage?.src),
              );
              const coverItem =
                categoryItems.length > 0
                  ? categoryItems[(randomOffsets[category.key] ?? 0) % categoryItems.length]
                  : undefined;
              const count = categoryCounts[category.key];

              return (
                <button
                  key={category.key}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => handleSelectCategory(category.key)}
                  className={cn(
                    "group relative aspect-[3/4] w-full overflow-hidden border text-left transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4",
                    selected
                      ? "border-slate ring-2 ring-slate ring-offset-2 ring-offset-paper"
                      : "border-border opacity-90 hover:opacity-100",
                  )}
                >
                  {coverItem?.mainImage?.src ? (
                    <>
                      <img
                        src={coverItem.mainImage.src}
                        alt={`${category.label} — ${coverItem.title}`}
                        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                      />
                      <div
                        aria-hidden
                        className="absolute inset-0 bg-gradient-to-t from-slate/85 via-slate/20 to-transparent"
                      />
                      <div className="absolute inset-x-0 bottom-0 p-5 text-paper md:p-6">
                        <p className="font-display text-2xl leading-tight md:text-3xl">
                          {category.label}
                        </p>
                        <p className="mt-1 eyebrow !text-paper/80">
                          {count} {count === 1 ? "piece" : "pieces"}
                        </p>
                      </div>
                    </>
                  ) : (
                    <div className="placeholder-slot flex h-full w-full flex-col items-center justify-center p-6 text-center">
                      <p className="font-display text-2xl text-foreground md:text-3xl">
                        {category.label}
                      </p>
                      <p className="mt-2 eyebrow text-muted-foreground">
                        {count > 0
                          ? `${count} ${count === 1 ? "piece" : "pieces"}`
                          : "Collection forthcoming"}
                      </p>
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          <div
            aria-label="Filter collection pieces"
            className="mt-5 flex flex-wrap items-center justify-between gap-4 border-b border-border pb-5"
          >
            <div className="flex flex-wrap items-center gap-3">
              <div role="group" aria-label="Availability filter" className="flex flex-wrap gap-1.5">
                {(
                  [
                    { key: "all", label: "All" },
                    { key: "available", label: "Available" },
                    { key: "out_of_stock", label: "Out of stock" },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    aria-pressed={availabilityFilter === opt.key}
                    onClick={() => {
                      setAvailabilityFilter(opt.key);
                      setExpanded(false);
                    }}
                    className={cn(
                      "border px-3 py-1.5 text-xs uppercase tracking-[0.14em] transition-colors",
                      availabilityFilter === opt.key
                        ? "border-slate bg-slate text-paper"
                        : "border-border bg-paper/60 text-muted-foreground hover:border-foreground hover:text-foreground",
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <label className="inline-flex items-center gap-2 text-xs text-muted-foreground">
                <span className="uppercase tracking-[0.14em]">Size</span>
                <select
                  aria-label="Filter by size"
                  value={sizeFilter}
                  onChange={(e) => {
                    setSizeFilter(e.target.value);
                    setExpanded(false);
                  }}
                  className="border border-border bg-paper px-2.5 py-1.5 text-xs text-foreground"
                >
                  <option value="all">All sizes</option>
                  {filterOptions.sizes.map((size) => (
                    <option key={size} value={size}>
                      {size}
                    </option>
                  ))}
                </select>
              </label>

              <label className="inline-flex items-center gap-2 text-xs text-muted-foreground">
                <span className="uppercase tracking-[0.14em]">Colour</span>
                <select
                  aria-label="Filter by colour"
                  value={colorFilter}
                  onChange={(e) => {
                    setColorFilter(e.target.value);
                    setExpanded(false);
                  }}
                  className="border border-border bg-paper px-2.5 py-1.5 text-xs text-foreground"
                >
                  <option value="all">All colours</option>
                  {filterOptions.colors.map((color) => (
                    <option key={color} value={color}>
                      {color}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  setAvailabilityFilter("all");
                  setSizeFilter("all");
                  setColorFilter("all");
                }}
                className="text-xs text-maroon underline underline-offset-4 hover:text-foreground"
              >
                Reset filters
              </button>
            )}
          </div>

          {visibleShawls.length > 0 ? (
            <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4 lg:gap-x-7">
              {visibleShawls.map((item) => (
                <article key={item.id} className="group flex flex-col">
                  <Link
                    to="/collection/$slug"
                    params={{ slug: item.slug }}
                    search={previewMode ? { preview: 1 } : {}}
                    className="block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4"
                  >
                    <div className="relative aspect-[3/4] overflow-hidden border border-border bg-paper">
                      {item.mainImage?.src ? (
                        <img
                          src={item.mainImage.src}
                          alt={item.mainImage.alt}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center p-4 text-center text-xs text-muted-foreground">
                          {item.title}
                        </div>
                      )}
                      {item.isDraft && (
                        <div className="absolute left-2.5 top-2.5">
                          <span className="border border-brass/50 bg-cashmere/95 px-2 py-0.5 text-[0.65rem] uppercase tracking-[0.14em] text-slate">
                            Draft
                          </span>
                        </div>
                      )}
                    </div>
                    <div className="mt-3.5 space-y-1">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <p className="eyebrow text-muted-foreground">
                          {item.weaveTechnique ?? "Handwoven Pashmina"}
                        </p>
                        {typeof item.priceInr === "number" && (
                          <p className="font-sans text-sm font-medium text-foreground">
                            {formatInr(item.priceInr)}
                          </p>
                        )}
                      </div>
                      <h3 className="font-display text-xl leading-snug text-foreground">
                        {item.title}
                      </h3>
                      {(item.dimensions || item.colors.length > 0) && (
                        <p className="text-xs text-muted-foreground">
                          {[item.dimensions, item.colors.slice(0, 2).join(" & ")]
                            .filter(Boolean)
                            .join(" · ")}
                        </p>
                      )}
                      <p
                        className={cn(
                          "text-[0.7rem] uppercase tracking-[0.14em]",
                          item.availabilityStatus === "out_of_stock"
                            ? "text-maroon"
                            : "text-muted-foreground",
                        )}
                      >
                        {item.availabilityStatus === "out_of_stock" ? "Out of stock" : "Available"}
                      </p>
                    </div>
                  </Link>
                </article>
              ))}
            </div>
          ) : (
            <div className="mt-10 border border-border bg-paper/70 p-8 text-center">
              <p className="font-display text-2xl text-foreground">
                {categoryCounts[activeCategory] === 0
                  ? `No pieces published in ${activeCategoryMeta?.label ?? "this category"} yet.`
                  : "No shawls match the selected filters."}
              </p>
              <p className="mt-2 text-sm text-muted-foreground">
                {categoryCounts[activeCategory] === 0
                  ? "Publish shawls under this category in Sanity Studio to feature them here."
                  : "Try clearing or changing your size, colour, or availability filter."}
              </p>
            </div>
          )}

          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6">
            <div className="flex flex-wrap items-center gap-4">
              {hasMoreInline && (
                <button
                  type="button"
                  onClick={() => setExpanded((prev) => !prev)}
                  className="border border-slate px-5 py-2.5 eyebrow !text-slate transition-colors hover:bg-cashmere"
                >
                  {expanded
                    ? "Show fewer pieces"
                    : `Expand all ${filteredCategoryShawls.length} pieces`}
                </button>
              )}
              <Link
                to="/collection"
                search={
                  previewMode
                    ? { category: activeCategory, preview: 1 }
                    : { category: activeCategory }
                }
                className="inline-flex items-center gap-3 border border-slate bg-slate px-5 py-2.5 eyebrow !text-paper transition-opacity hover:opacity-90"
              >
                <span>Explore Full Collection</span>
                <span aria-hidden>→</span>
              </Link>
            </div>
            <p className="text-xs text-muted-foreground">
              Showing {visibleShawls.length} of {filteredCategoryShawls.length} pieces in{" "}
              {activeCategoryMeta?.label ?? "Collection"}
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id="authenticity"
      aria-labelledby="shawl-title"
      className="border-t border-border bg-cashmere/40"
    >
      <div className="mx-auto max-w-[1440px] px-5 py-12 md:px-10 md:py-16">
        {shawl ? (
          <div className="grid gap-6 md:grid-cols-12">
            <div className="md:col-span-4">
              <p className="eyebrow text-maroon">Collection</p>
              <h2 id="shawl-title" className="mt-4 text-4xl leading-tight md:text-5xl">
                {shawl.title}
              </h2>
              <p className="mt-6 leading-relaxed text-muted-foreground">
                {shawl.description ??
                  shawl.provenance ??
                  "Each piece documented here is accompanied by the chapters and artisans behind it."}
              </p>
              {(shawl.materials.length > 0 || shawl.dimensions || shawl.provenance) && (
                <dl className="mt-5 space-y-2 text-sm text-muted-foreground">
                  {shawl.materials.length > 0 && (
                    <div>
                      <dt className="inline font-medium text-foreground">Materials: </dt>
                      <dd className="inline">{shawl.materials.join(", ")}</dd>
                    </div>
                  )}
                  {shawl.dimensions && (
                    <div>
                      <dt className="inline font-medium text-foreground">Dimensions: </dt>
                      <dd className="inline">{shawl.dimensions}</dd>
                    </div>
                  )}
                  {shawl.provenance && (
                    <div>
                      <dt className="inline font-medium text-foreground">
                        Provenance{shawl.provenanceVerified ? " · verified" : ""}:{" "}
                      </dt>
                      <dd className="inline">{shawl.provenance}</dd>
                    </div>
                  )}
                </dl>
              )}
              <div className="mt-8 border-t border-border pt-6">
                <p className="eyebrow text-muted-foreground">One-of-one Basohali editions</p>
                <Link
                  to="/collection"
                  className="mt-3 inline-flex items-center gap-3 border border-slate bg-slate px-5 py-2.5 eyebrow !text-paper transition-opacity hover:opacity-90"
                >
                  Explore the Shawl Collection <span aria-hidden>→</span>
                </Link>
              </div>
            </div>
            <figure className="md:col-span-8 md:row-span-2">
              <MediaSlot
                kind="shawl"
                src={shawl.mainImage?.src}
                label="Full drape photograph"
                alt={shawl.mainImage?.alt ?? "Finished shawl in full-length drape"}
                className="aspect-[3/4] w-full md:aspect-[4/5]"
              />
              <figcaption className="mt-2 eyebrow">
                {shawl.mainImage?.caption ?? "Plate III — Full drape"}
              </figcaption>
            </figure>
            <div className="grid grid-cols-3 gap-3 md:col-span-4 md:grid-cols-1 md:self-end">
              {detailLabels.map(([l, a], index) => {
                const image = shawl.gallery[index];
                return (
                  <figure key={l}>
                    <MediaSlot
                      src={image?.src}
                      label={l}
                      alt={image?.alt ?? a}
                      className="aspect-square w-full md:aspect-[16/9] [&>span]:max-md:hidden"
                    />
                    <figcaption className="mt-1 eyebrow !text-[0.6rem]">
                      {image?.caption ?? l}
                    </figcaption>
                  </figure>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="grid gap-8 md:grid-cols-12 md:items-center">
            <div className="md:col-span-6">
              <p className="eyebrow text-maroon">Collection</p>
              <h2 id="shawl-title" className="mt-4 text-4xl leading-tight md:text-5xl">
                Authentic Pashmina, woven one piece at a time.
              </h2>
              <p className="mt-5 max-w-xl leading-relaxed text-muted-foreground">
                Every shawl in our Basohali archive is hand-spun on the Charkha, woven on the Khaddi
                handloom, and documented in natural daylight before publication.
              </p>
            </div>
            <div className="border-t border-border pt-6 md:col-span-5 md:col-start-8 md:border-l md:border-t-0 md:pl-10 md:pt-0">
              <p className="eyebrow text-muted-foreground">Editorial review</p>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                {previewMode
                  ? "No shawl drafts are currently available for preview."
                  : "Published shawl editions appear here as soon as each piece is verified and published in Sanity Studio."}
              </p>
              <Link
                to="/collection"
                className="mt-6 inline-flex items-center gap-3 border border-slate bg-slate px-5 py-2.5 eyebrow !text-paper transition-opacity hover:opacity-90"
              >
                <span>Open Collection Page</span>
                <span aria-hidden>→</span>
              </Link>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export function PreservationSection({ cta }: { cta: SiteSettingsView["cta"] }) {
  return (
    <section id="support" aria-labelledby="support-title" className="border-t border-border">
      <div className="mx-auto grid max-w-[1440px] gap-10 px-5 py-12 md:grid-cols-12 md:px-10 md:py-16">
        <div className="md:col-span-6">
          <p className="eyebrow">Why this craft matters</p>
          <h2 id="support-title" className="mt-4 text-4xl leading-tight md:text-5xl">
            {cta.heading}
          </h2>
          <p className="mt-6 leading-relaxed text-muted-foreground">{cta.body}</p>
        </div>
        <div className="border-t border-foreground/30 pt-8 md:col-span-5 md:col-start-8 md:border-l md:border-t-0 md:pl-10 md:pt-0">
          <p className="eyebrow">{cta.eyebrow}</p>
          <p className="mt-4 font-display text-3xl leading-snug">{cta.statement}</p>
          <a
            href={cta.buttonHref}
            className="mt-8 inline-flex items-center gap-3 bg-slate px-6 py-3 eyebrow !text-paper transition-opacity hover:opacity-90"
          >
            {cta.buttonLabel} <span aria-hidden>→</span>
          </a>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{cta.impactNote}</p>
          {cta.isPlaceholderContact && (
            <p className="mt-3 text-xs text-muted-foreground">
              Placeholder contact address — to be replaced.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

export function SiteFooter({
  brandName,
  footerText,
}: Pick<SiteSettingsView, "brandName" | "footerText">) {
  return (
    <footer className="border-t border-border bg-slate text-paper">
      <div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-6 px-5 py-12 md:flex-row md:px-10">
        <p className="font-display text-2xl">{brandName}</p>
        <p className="max-w-md text-sm text-paper/70">{footerText}</p>
      </div>
    </footer>
  );
}
