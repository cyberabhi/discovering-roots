import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Sparkles } from "lucide-react";
import { SiteFooter } from "@/components/site/Sections";
import { SiteHeader } from "@/components/site/SiteHeader";
import {
  CATALOGUE_FILTERS,
  COLLECTION_CATEGORIES,
  filterCatalogueShawls,
  type AvailabilityFilter,
  type CatalogueFilterKey,
  type CatalogueShawl,
  type CollectionCategory,
} from "@/data/catalogue";
import { collectionShawlsQuery } from "@/lib/catalogue.functions";
import { applyShawlFilters, extractFilterOptions } from "@/lib/collection-filters";
import { formatInr } from "@/lib/format";
import { cn } from "@/lib/utils";

interface CollectionSearch {
  preview?: 1;
  category?: "all" | CollectionCategory;
}

function parseCategorySearch(raw: unknown): "all" | CollectionCategory | undefined {
  if (
    raw === "all" ||
    raw === "traditional-choices" ||
    raw === "masterworks" ||
    raw === "collectors-pieces"
  ) {
    return raw;
  }
  return undefined;
}

export const Route = createFileRoute("/collection/")({
  validateSearch: (search: Record<string, unknown>): CollectionSearch => {
    const category = parseCategorySearch(search["category"]);
    return {
      ...(search["preview"] === 1 || search["preview"] === "1" ? { preview: 1 } : {}),
      ...(category ? { category } : {}),
    };
  },
  loaderDeps: ({ search }) => ({ preview: search.preview === 1 }),
  loader: ({ context, deps }) =>
    context.queryClient.fetchQuery(collectionShawlsQuery(deps.preview ? "preview" : "published")),
  head: () => ({
    meta: [
      { title: "The Collection — Discovering Roots · Basohali Pashmina" },
      {
        name: "description",
        content:
          "One-of-a-kind hand-spun and handwoven Basohali Pashmina shawls documented in natural light. Visible INR pricing and verified craft provenance.",
      },
      { property: "og:title", content: "The Collection — Discovering Roots" },
      {
        property: "og:description",
        content: "Explore unique, hand-finished Basohali Pashmina editions.",
      },
      { property: "og:type", content: "website" },
    ],
  }),
  component: CollectionPage,
});

function CollectionCard({ shawl }: { shawl: CatalogueShawl }) {
  const hoverImage = shawl.gallery[0];
  return (
    <article className="group flex flex-col">
      <Link
        to="/collection/$slug"
        params={{ slug: shawl.slug }}
        className="block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4"
      >
        <div className="relative aspect-[3/4] overflow-hidden border border-border bg-cashmere/45">
          <img
            src={shawl.mainImage.src}
            alt={shawl.mainImage.alt}
            loading="lazy"
            className={cn(
              "h-full w-full object-cover transition-all duration-700 ease-out",
              hoverImage ? "group-hover:opacity-0" : "group-hover:scale-[1.03]",
            )}
          />
          {hoverImage && (
            <img
              src={hoverImage.src}
              alt=""
              aria-hidden
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover opacity-0 transition-all duration-700 ease-out group-hover:scale-[1.03] group-hover:opacity-100"
            />
          )}
          {shawl.editorialStatus !== "published" && shawl.needsOwnerConfirmation && (
            <div className="absolute left-2.5 top-2.5">
              <span className="border border-brass/50 bg-cashmere/95 px-2 py-0.5 text-[0.65rem] uppercase tracking-[0.14em] text-slate">
                Draft review
              </span>
            </div>
          )}
        </div>

        <div className="mt-3.5 space-y-1.5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="eyebrow text-muted-foreground">{shawl.weaveTechnique}</p>
            <p className="font-sans text-sm font-medium text-foreground">
              {typeof shawl.priceInr === "number" ? formatInr(shawl.priceInr) : "Price on request"}
            </p>
          </div>
          <h2 className="font-display text-xl leading-snug text-foreground md:text-2xl">
            {shawl.title}
          </h2>
          {(shawl.dimensions.raw || shawl.colors.length > 0) && (
            <p className="text-xs text-muted-foreground sm:text-sm">
              {[shawl.dimensions.raw, shawl.colors.slice(0, 2).join(" & ")]
                .filter(Boolean)
                .join(" · ")}
            </p>
          )}
          <p
            className={cn(
              "text-[0.7rem] uppercase tracking-[0.14em]",
              shawl.availabilityStatus === "out_of_stock" ? "text-maroon" : "text-muted-foreground",
            )}
          >
            {shawl.availabilityStatus === "out_of_stock" ? "Out of stock" : "Available"}
          </p>
        </div>
      </Link>
    </article>
  );
}

function CollectionPage() {
  const { shawls, preview, notice, collection } = Route.useLoaderData();
  const { category: searchCategory } = Route.useSearch();

  const [activeCategory, setActiveCategory] = useState<"all" | CollectionCategory>(
    searchCategory ?? "all",
  );
  const [activeCraftFilter, setActiveCraftFilter] = useState<CatalogueFilterKey>("all");
  const [availabilityFilter, setAvailabilityFilter] = useState<AvailabilityFilter>("all");
  const [sizeFilter, setSizeFilter] = useState("all");
  const [colorFilter, setColorFilter] = useState("all");

  useEffect(() => {
    if (searchCategory) {
      setActiveCategory(searchCategory);
      setSizeFilter("all");
      setColorFilter("all");
      setAvailabilityFilter("all");
      setActiveCraftFilter("all");
    }
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    }
  }, [searchCategory]);

  const filterable = useMemo(
    () =>
      shawls.map((item) => ({
        ...item,
        dimensionsText: item.dimensions.raw,
      })),
    [shawls],
  );

  const categoryCounts = useMemo(() => {
    const counts: Record<CollectionCategory, number> = {
      "traditional-choices": 0,
      masterworks: 0,
      "collectors-pieces": 0,
    };
    for (const s of filterable) counts[s.category] += 1;
    return counts;
  }, [filterable]);

  const filterOptions = useMemo(
    () => extractFilterOptions(filterable, activeCategory),
    [filterable, activeCategory],
  );

  const filtered = useMemo(() => {
    const byCraft = filterCatalogueShawls(filterable, activeCraftFilter);
    return applyShawlFilters(byCraft, {
      category: activeCategory,
      size: sizeFilter,
      color: colorFilter,
      availability: availabilityFilter,
    });
  }, [filterable, activeCraftFilter, activeCategory, sizeFilter, colorFilter, availabilityFilter]);

  const activeCategoryMeta = COLLECTION_CATEGORIES.find((c) => c.key === activeCategory);
  const rawSpotlight = shawls.find((item) => item.isFeaturedSpotlight);
  const spotlight =
    rawSpotlight && (activeCategory === "all" || rawSpotlight.category === activeCategory)
      ? rawSpotlight
      : undefined;
  const hasAnyFilter =
    activeCraftFilter !== "all" ||
    availabilityFilter !== "all" ||
    sizeFilter !== "all" ||
    colorFilter !== "all";

  return (
    <>
      <SiteHeader homePrefix="/" previewMode={preview} />
      <main id="main" className={preview ? "min-h-screen pt-[6.5rem]" : "min-h-screen pt-16"}>
        {notice && (
          <div className="border-b border-border bg-cashmere/70 px-5 py-2.5 text-center text-xs text-muted-foreground md:px-10">
            {notice}
          </div>
        )}
        <section className="border-b border-border bg-cashmere/35">
          <div className="mx-auto max-w-[1440px] px-5 py-14 md:px-10 md:py-20">
            <p className="eyebrow text-maroon">
              {activeCategoryMeta ? `Collection · ${activeCategoryMeta.label}` : collection.eyebrow}
            </p>
            <div className="mt-4 grid gap-8 md:grid-cols-12 md:items-end">
              <div className="md:col-span-7">
                <h1 className="text-4xl leading-[1.02] md:text-6xl">
                  {activeCategoryMeta ? activeCategoryMeta.label : collection.title}
                </h1>
              </div>
              <div className="md:col-span-5">
                <p className="leading-relaxed text-muted-foreground">
                  {activeCategoryMeta ? activeCategoryMeta.description : collection.intro}
                </p>
              </div>
            </div>
          </div>
        </section>

        {spotlight && (
          <section
            aria-labelledby="barati-spotlight-heading"
            className="border-b border-border bg-paper"
          >
            <div className="mx-auto grid max-w-[1440px] gap-8 px-5 py-12 md:grid-cols-12 md:items-center md:px-10 md:py-16">
              <div className="md:col-span-6">
                <Link
                  to="/collection/$slug"
                  params={{ slug: spotlight.slug }}
                  className="block overflow-hidden border border-border bg-cashmere/40"
                >
                  <img
                    src={spotlight.mainImage.src}
                    alt={spotlight.mainImage.alt}
                    className="aspect-[4/3] w-full object-cover transition-transform duration-700 hover:scale-[1.02]"
                  />
                </Link>
              </div>
              <div className="md:col-span-5 md:col-start-8">
                <p className="inline-flex items-center gap-2 eyebrow text-maroon">
                  <Sparkles size={12} aria-hidden />
                  <span>Editorial Feature · Heirloom Commission</span>
                </p>
                <h2
                  id="barati-spotlight-heading"
                  className="mt-3 font-display text-3xl leading-tight md:text-5xl"
                >
                  {spotlight.title}
                </h2>
                <p className="mt-3 text-sm text-muted-foreground">
                  Designed by Rajni Sharma · Handcrafted by Jyoti Devi · {spotlight.dimensions.raw}
                </p>
                <p className="mt-5 leading-relaxed text-muted-foreground">
                  Rare double-sided needlework bringing a Punjabi wedding procession to life stitch
                  by stitch across nearly three months of dedicated handwork.
                </p>
                <div className="mt-6 flex flex-wrap items-center gap-5">
                  {typeof spotlight.priceInr === "number" && (
                    <span className="font-display text-2xl text-foreground">
                      {formatInr(spotlight.priceInr)}
                    </span>
                  )}
                  <Link
                    to="/collection/$slug"
                    params={{ slug: spotlight.slug }}
                    className="inline-flex items-center gap-2.5 bg-slate px-5 py-3 eyebrow !text-paper transition-opacity hover:opacity-90"
                  >
                    <span>Explore The Barati</span>
                    <ArrowRight size={14} aria-hidden />
                  </Link>
                </div>
              </div>
            </div>
          </section>
        )}

        <section
          aria-label="Shawl catalogue"
          className="mx-auto max-w-[1440px] px-5 py-12 md:px-10 md:py-16"
        >
          <div
            role="tablist"
            aria-label="Collection categories"
            className="flex flex-wrap gap-2 border-b border-border pb-4"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeCategory === "all"}
              onClick={() => {
                setActiveCategory("all");
                setSizeFilter("all");
                setColorFilter("all");
              }}
              className={cn(
                "border px-4 py-2 eyebrow transition-colors",
                activeCategory === "all"
                  ? "border-slate bg-slate !text-paper"
                  : "border-border bg-transparent text-muted-foreground hover:border-foreground hover:text-foreground",
              )}
            >
              All Categories ({shawls.length})
            </button>
            {COLLECTION_CATEGORIES.map((category) => (
              <button
                key={category.key}
                type="button"
                role="tab"
                aria-selected={activeCategory === category.key}
                onClick={() => {
                  setActiveCategory(category.key);
                  setSizeFilter("all");
                  setColorFilter("all");
                }}
                className={cn(
                  "border px-4 py-2 eyebrow transition-colors",
                  activeCategory === category.key
                    ? "border-slate bg-slate !text-paper"
                    : "border-border bg-transparent text-muted-foreground hover:border-foreground hover:text-foreground",
                )}
              >
                {category.label} ({categoryCounts[category.key]})
              </button>
            ))}
          </div>

          <div className="mt-5 flex flex-col justify-between gap-5 border-b border-border pb-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3">
                <div
                  role="group"
                  aria-label="Availability filter"
                  className="flex flex-wrap gap-1.5"
                >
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
                      onClick={() => setAvailabilityFilter(opt.key)}
                      className={cn(
                        "border px-3 py-1.5 text-xs uppercase tracking-[0.14em] transition-colors",
                        availabilityFilter === opt.key
                          ? "border-slate bg-slate text-paper"
                          : "border-border bg-transparent text-muted-foreground hover:border-foreground hover:text-foreground",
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
                    onChange={(e) => setSizeFilter(e.target.value)}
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
                    onChange={(e) => setColorFilter(e.target.value)}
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

              <div className="flex items-center gap-4">
                {hasAnyFilter && (
                  <button
                    type="button"
                    onClick={() => {
                      setActiveCraftFilter("all");
                      setAvailabilityFilter("all");
                      setSizeFilter("all");
                      setColorFilter("all");
                    }}
                    className="text-xs text-maroon underline underline-offset-4 hover:text-foreground"
                  >
                    Reset filters
                  </button>
                )}
                <p className="text-xs text-muted-foreground" aria-live="polite">
                  Showing {filtered.length} of {shawls.length} unique pieces
                </p>
              </div>
            </div>

            <div role="group" aria-label="Filter shawls by craft" className="flex flex-wrap gap-2">
              {CATALOGUE_FILTERS.map((filter) => {
                const selected = activeCraftFilter === filter.key;
                return (
                  <button
                    key={filter.key}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setActiveCraftFilter(filter.key)}
                    className={cn(
                      "border px-3.5 py-2 eyebrow transition-colors",
                      selected
                        ? "border-slate bg-slate !text-paper"
                        : "border-border bg-transparent text-muted-foreground hover:border-foreground hover:text-foreground",
                    )}
                  >
                    {filter.label}
                  </button>
                );
              })}
            </div>
          </div>

          {filtered.length > 0 ? (
            <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-3 lg:gap-x-9 lg:gap-y-14">
              {filtered.map((shawl) => (
                <CollectionCard key={shawl.productId} shawl={shawl} />
              ))}
            </div>
          ) : (
            <div className="mt-10 border border-border bg-cashmere/40 p-10 text-center">
              <p className="font-display text-2xl">
                No shawls match the selected category or filters.
              </p>
              <p className="mt-2 text-sm text-muted-foreground">
                Adjust the category, size, colour, or availability selection above.
              </p>
            </div>
          )}
        </section>
      </main>
      <SiteFooter
        brandName="Discovering Roots"
        footerText="Saving and preserving the Pashmina crafting tradition of Basohali, Jammu & Kashmir."
      />
    </>
  );
}
