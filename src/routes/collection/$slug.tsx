import { useState } from "react";
import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Check, ShieldCheck, ShoppingBag } from "lucide-react";
import { ProductGallery } from "@/components/collection/ProductGallery";
import { SiteFooter } from "@/components/site/Sections";
import { SiteHeader } from "@/components/site/SiteHeader";
import { COLLECTION_CATEGORIES, type CatalogueShawl } from "@/data/catalogue";
import { useBag } from "@/lib/bag";
import { collectionShawlQuery } from "@/lib/catalogue.functions";
import { formatInr } from "@/lib/format";

interface DetailSearch {
  preview?: 1;
}

export const Route = createFileRoute("/collection/$slug")({
  validateSearch: (search: Record<string, unknown>): DetailSearch =>
    search["preview"] === 1 || search["preview"] === "1" ? { preview: 1 } : {},
  loaderDeps: ({ search }) => ({ preview: search.preview === 1 }),
  loader: async ({ context, params, deps }) => {
    const result = await context.queryClient.fetchQuery(
      collectionShawlQuery(params.slug, deps.preview ? "preview" : "published"),
    );
    if (!result.shawl) throw notFound();
    return result;
  },
  head: ({ loaderData }) => {
    const shawl = loaderData?.shawl;
    if (!shawl) {
      return { meta: [{ title: "Shawl not found — Discovering Roots" }] };
    }
    const priceLabel =
      typeof shawl.priceInr === "number" ? formatInr(shawl.priceInr) : "Price on request";
    const title = `${shawl.title} — Discovering Roots`;
    const description = [shawl.subtitle, shawl.dimensions.raw, priceLabel]
      .filter(Boolean)
      .join(" · ");
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "product" },
        { property: "og:image", content: shawl.mainImage.src },
      ],
    };
  },
  component: ProductDetailPage,
});

function buildProductJsonLd(shawl: CatalogueShawl) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: shawl.title,
    sku: shawl.productId,
    description: shawl.editorialDescription,
    image: [shawl.mainImage.src, ...shawl.gallery.map((g) => g.src)],
    brand: {
      "@type": "Brand",
      name: "Discovering Roots",
    },
    material: shawl.material.join(", "),
    ...(typeof shawl.priceInr === "number"
      ? {
          offers: {
            "@type": "Offer",
            priceCurrency: "INR",
            price: shawl.priceInr,
            availability:
              shawl.availabilityStatus === "out_of_stock"
                ? "https://schema.org/OutOfStock"
                : "https://schema.org/InStock",
            itemCondition: "https://schema.org/NewCondition",
          },
        }
      : {}),
  };
}

function ProductDetailPage() {
  const { shawl, preview } = Route.useLoaderData();
  const navigate = useNavigate();
  const { addItem, hasItem } = useBag();
  const [feedback, setFeedback] = useState<string | null>(null);

  if (!shawl) return null;

  const inBag = hasItem(shawl.productId);
  const isAvailable = shawl.availabilityStatus !== "out_of_stock";
  const canPurchase = isAvailable && typeof shawl.priceInr === "number" && shawl.priceInr > 0;
  const categoryLabel =
    COLLECTION_CATEGORIES.find((c) => c.key === shawl.category)?.label ?? "Traditional Choices";
  const allImages = [shawl.mainImage, ...shawl.gallery];

  const handleAddToBag = () => {
    if (typeof shawl.priceInr !== "number" || shawl.priceInr <= 0) return;
    const result = addItem({
      productId: shawl.productId,
      slug: shawl.slug,
      title: shawl.title,
      subtitle: shawl.subtitle,
      priceInr: shawl.priceInr,
      dimensions: shawl.dimensions.raw,
      imageSrc: shawl.mainImage.src,
      imageAlt: shawl.mainImage.alt,
    });
    if (result.added) {
      setFeedback("Added to your bag. One-of-a-kind quantity: 1.");
    } else {
      setFeedback("This unique shawl is already in your bag.");
    }
  };

  const handleBuyNow = () => {
    if (!canPurchase) return;
    handleAddToBag();
    void navigate({ to: "/bag" });
  };

  const jsonLd = JSON.stringify(buildProductJsonLd(shawl));

  return (
    <>
      <SiteHeader homePrefix="/" previewMode={preview} />
      <main
        id="main"
        className={
          preview ? "min-h-screen pb-24 pt-[6.5rem] md:pb-12" : "min-h-screen pb-24 pt-16 md:pb-12"
        }
      >
        <script
          type="application/ld+json"
          // Safe: serialized directly from static catalogue fields without user HTML.
          dangerouslySetInnerHTML={{ __html: jsonLd }}
        />

        <div className="mx-auto max-w-[1440px] px-5 pt-8 md:px-10 md:pt-10">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-xs text-muted-foreground"
          >
            <Link
              to="/collection"
              className="inline-flex items-center gap-1.5 eyebrow text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft size={13} aria-hidden />
              <span>Collection</span>
            </Link>
            <span aria-hidden>/</span>
            <span className="truncate text-foreground">{shawl.title}</span>
          </nav>

          {shawl.editorialStatus !== "published" &&
            shawl.needsOwnerConfirmation &&
            shawl.reviewNote && (
              <div
                role="note"
                className="mt-6 border border-brass/50 bg-cashmere/70 px-4 py-3 text-xs leading-relaxed text-foreground"
              >
                <strong className="uppercase tracking-[0.14em]">Draft catalogue note:</strong>{" "}
                {shawl.reviewNote}
              </div>
            )}

          <div className="mt-8 grid gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-7">
              <ProductGallery title={shawl.title} images={allImages} />
            </div>

            <div className="lg:col-span-5">
              <div className="space-y-6 lg:sticky lg:top-24">
                <div>
                  <p className="eyebrow text-maroon">
                    {shawl.isFeaturedSpotlight
                      ? `${categoryLabel} · Editorial Spotlight`
                      : `${categoryLabel} · Basohali Handloom`}
                  </p>
                  <h1 className="mt-3 font-display text-4xl leading-[1.04] md:text-5xl">
                    {shawl.title}
                  </h1>
                  <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                    {shawl.subtitle}
                  </p>
                </div>

                <div className="flex flex-wrap items-baseline justify-between gap-4 border-y border-border py-4">
                  <div>
                    <p className="font-display text-3xl text-foreground">
                      {typeof shawl.priceInr === "number" && shawl.priceInr > 0
                        ? formatInr(shawl.priceInr)
                        : "Price on request"}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      INR · Checkout currency for India &amp; international collectors
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 border border-border bg-cashmere/60 px-2.5 py-1 eyebrow text-foreground">
                    <ShieldCheck size={13} aria-hidden />
                    <span>{isAvailable ? "Available" : "Out of stock"}</span>
                  </span>
                </div>

                {shawl.editorialDescription && (
                  <p className="leading-relaxed text-muted-foreground">
                    {shawl.editorialDescription}
                  </p>
                )}

                {canPurchase ? (
                  <div className="hidden gap-3 sm:flex">
                    <button
                      type="button"
                      onClick={handleBuyNow}
                      className="flex-1 bg-slate px-6 py-3.5 eyebrow !text-paper transition-opacity hover:opacity-90"
                    >
                      Buy Now
                    </button>
                    <button
                      type="button"
                      onClick={handleAddToBag}
                      className="inline-flex flex-1 items-center justify-center gap-2 border border-slate px-6 py-3.5 eyebrow !text-slate transition-colors hover:bg-cashmere"
                    >
                      {inBag ? (
                        <Check size={14} aria-hidden />
                      ) : (
                        <ShoppingBag size={14} aria-hidden />
                      )}
                      <span>{inBag ? "In Bag" : "Add to Bag"}</span>
                    </button>
                  </div>
                ) : (
                  <p className="border border-border bg-cashmere/50 px-4 py-3 text-sm text-muted-foreground">
                    {isAvailable
                      ? "Pricing for this edition is being confirmed in our studio archive."
                      : "This one-of-a-kind piece is currently out of stock."}
                  </p>
                )}

                {feedback && (
                  <p role="status" className="text-xs text-maroon">
                    {feedback}{" "}
                    <Link to="/bag" className="underline underline-offset-2">
                      View bag
                    </Link>
                  </p>
                )}

                <dl className="divide-y divide-border border-t border-border text-sm">
                  {shawl.dimensions.raw && (
                    <div className="grid grid-cols-3 gap-3 py-3">
                      <dt className="eyebrow text-muted-foreground">Dimensions</dt>
                      <dd className="col-span-2 text-foreground">{shawl.dimensions.raw}</dd>
                    </div>
                  )}
                  <div className="grid grid-cols-3 gap-3 py-3">
                    <dt className="eyebrow text-muted-foreground">Weave</dt>
                    <dd className="col-span-2 text-foreground">{shawl.weaveTechnique}</dd>
                  </div>
                  {shawl.colors.length > 0 && (
                    <div className="grid grid-cols-3 gap-3 py-3">
                      <dt className="eyebrow text-muted-foreground">Colours</dt>
                      <dd className="col-span-2 text-foreground">{shawl.colors.join(", ")}</dd>
                    </div>
                  )}
                  {shawl.material.length > 0 && (
                    <div className="grid grid-cols-3 gap-3 py-3">
                      <dt className="eyebrow text-muted-foreground">Material</dt>
                      <dd className="col-span-2 text-foreground">{shawl.material.join(" · ")}</dd>
                    </div>
                  )}
                  {shawl.embroideryDetails && (
                    <div className="grid grid-cols-3 gap-3 py-3">
                      <dt className="eyebrow text-muted-foreground">Embroidery</dt>
                      <dd className="col-span-2 text-foreground">{shawl.embroideryDetails}</dd>
                    </div>
                  )}
                  <div className="grid grid-cols-3 gap-3 py-3">
                    <dt className="eyebrow text-muted-foreground">Attribution</dt>
                    <dd className="col-span-2 text-foreground">
                      {shawl.artisanCredits?.verified ? (
                        <span>
                          {shawl.artisanCredits.designer &&
                            `Designed by ${shawl.artisanCredits.designer}`}
                          {shawl.artisanCredits.designer && shawl.artisanCredits.artisan && " · "}
                          {shawl.artisanCredits.artisan &&
                            `Handcrafted by ${shawl.artisanCredits.artisan}`}
                          {shawl.artisanCredits.duration && ` (${shawl.artisanCredits.duration})`}
                        </span>
                      ) : (
                        <span className="text-muted-foreground">
                          {shawl.artisanCredits?.note ??
                            "Basohali artisan attribution pending verification."}
                        </span>
                      )}
                    </dd>
                  </div>
                  <div className="grid grid-cols-3 gap-3 py-3">
                    <dt className="eyebrow text-muted-foreground">Care</dt>
                    <dd className="col-span-2 text-muted-foreground">{shawl.careInstructions}</dd>
                  </div>
                  <div className="grid grid-cols-3 gap-3 py-3">
                    <dt className="eyebrow text-muted-foreground">Shipping</dt>
                    <dd className="col-span-2 text-muted-foreground">{shawl.shippingSummary}</dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>

          {shawl.isFeaturedSpotlight && (
            <section
              aria-labelledby="barati-editorial-feature"
              className="mt-16 border-t border-border pt-14 md:mt-24"
            >
              <div className="grid gap-10 md:grid-cols-12">
                <div className="md:col-span-5">
                  <p className="eyebrow text-maroon">Double-Sided Needlework · Provenance Study</p>
                  <h2
                    id="barati-editorial-feature"
                    className="mt-3 font-display text-3xl leading-tight md:text-5xl"
                  >
                    Two faces of one celebration, stitch by stitch.
                  </h2>
                  <p className="mt-5 leading-relaxed text-muted-foreground">
                    “Perhaps one day, it will not simply remind you of a wedding — it will remind
                    you of someone you loved, a celebration you cherished, and a moment you never
                    wanted to forget.”
                  </p>
                  <dl className="mt-6 space-y-2 border-l-2 border-maroon pl-4 text-sm">
                    <div>
                      <dt className="inline font-medium text-foreground">Design: </dt>
                      <dd className="inline text-muted-foreground">Rajni Sharma</dd>
                    </div>
                    <div>
                      <dt className="inline font-medium text-foreground">Embroidery: </dt>
                      <dd className="inline text-muted-foreground">
                        Jyoti Devi (nearly three months of handwork)
                      </dd>
                    </div>
                    <div>
                      <dt className="inline font-medium text-foreground">Technique: </dt>
                      <dd className="inline text-muted-foreground">
                        Rare double-sided embroidery on natural white Pashmina
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 md:col-span-7">
                  {shawl.gallery.slice(0, 3).map((plate) => (
                    <figure
                      key={plate.src}
                      className="overflow-hidden border border-border bg-cashmere/40 first:sm:col-span-2"
                    >
                      <img
                        src={plate.src}
                        alt={plate.alt}
                        loading="lazy"
                        className="aspect-[16/10] w-full object-cover"
                      />
                      <figcaption className="border-t border-border bg-paper/75 px-3.5 py-2 eyebrow text-muted-foreground">
                        {plate.caption}
                      </figcaption>
                    </figure>
                  ))}
                </div>
              </div>
            </section>
          )}
        </div>

        {/* Mobile sticky purchase bar */}
        {canPurchase && (
          <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-paper/95 px-4 py-3 backdrop-blur-sm sm:hidden">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[0.65rem] uppercase tracking-[0.16em] text-muted-foreground">
                  1 of 1 · INR
                </p>
                <p className="font-display text-xl text-foreground">{formatInr(shawl.priceInr!)}</p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleAddToBag}
                  className="border border-slate px-3.5 py-2.5 eyebrow !text-slate"
                >
                  {inBag ? "In Bag" : "Add"}
                </button>
                <button
                  type="button"
                  onClick={handleBuyNow}
                  className="bg-slate px-4 py-2.5 eyebrow !text-paper"
                >
                  Buy Now
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
      <SiteFooter
        brandName="Discovering Roots"
        footerText="Saving and preserving the Pashmina crafting tradition of Basohali, Jammu & Kashmir."
      />
    </>
  );
}
