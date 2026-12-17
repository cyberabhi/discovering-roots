import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Trash2 } from "lucide-react";
import { SiteFooter } from "@/components/site/Sections";
import { SiteHeader } from "@/components/site/SiteHeader";
import { useBag } from "@/lib/bag";
import { formatInr } from "@/lib/format";

export const Route = createFileRoute("/bag")({
  head: () => ({
    meta: [
      { title: "Shopping Bag — Discovering Roots" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: BagPage,
});

function BagPage() {
  const { items, subtotalInr, removeItem, hydrated } = useBag();

  return (
    <>
      <SiteHeader homePrefix="/" />
      <main id="main" className="min-h-screen pt-16">
        <div className="mx-auto max-w-[1120px] px-5 py-12 md:px-10 md:py-16">
          <Link
            to="/collection"
            className="inline-flex items-center gap-1.5 eyebrow text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft size={13} aria-hidden />
            <span>Continue browsing collection</span>
          </Link>

          <h1 className="mt-4 font-display text-4xl md:text-5xl">Your Selection</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Every shawl is a unique quantity-1 edition. Stock is verified and reserved atomically on
            the server when checkout begins.
          </p>

          {!hydrated ? (
            <p className="mt-10 text-sm text-muted-foreground" role="status">
              Loading your bag…
            </p>
          ) : items.length === 0 ? (
            <div className="mt-10 border border-border bg-cashmere/40 p-8 text-center md:p-12">
              <p className="font-display text-2xl">Your bag is currently empty.</p>
              <p className="mt-2 text-sm text-muted-foreground">
                Explore the Basohali Pashmina collection to select a piece.
              </p>
              <Link
                to="/collection"
                className="mt-6 inline-flex items-center gap-2 bg-slate px-6 py-3 eyebrow !text-paper"
              >
                View Collection
              </Link>
            </div>
          ) : (
            <div className="mt-10 grid gap-10 lg:grid-cols-12">
              <ul className="divide-y divide-border border-y border-border lg:col-span-7">
                {items.map((item) => (
                  <li key={item.productId} className="flex gap-4 py-6">
                    <Link to="/collection/$slug" params={{ slug: item.slug }} className="shrink-0">
                      <img
                        src={item.imageSrc}
                        alt={item.imageAlt}
                        className="h-28 w-24 border border-border object-cover"
                      />
                    </Link>
                    <div className="flex flex-1 flex-col justify-between">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <Link
                            to="/collection/$slug"
                            params={{ slug: item.slug }}
                            className="font-display text-xl text-foreground hover:underline"
                          >
                            {item.title}
                          </Link>
                          <p className="mt-1 text-xs text-muted-foreground">
                            {item.dimensions} · Quantity: 1 (unique piece)
                          </p>
                        </div>
                        <p className="font-sans text-sm font-medium text-foreground">
                          {formatInr(item.priceInr)}
                        </p>
                      </div>
                      <div className="mt-4 flex justify-end">
                        <button
                          type="button"
                          onClick={() => removeItem(item.productId)}
                          className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-destructive"
                        >
                          <Trash2 size={13} aria-hidden />
                          <span>Remove</span>
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              <aside className="border border-border bg-cashmere/45 p-6 lg:col-span-5">
                <h2 className="font-display text-2xl">Order Summary</h2>
                <dl className="mt-5 space-y-3 border-b border-border pb-4 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Pieces ({items.length})</dt>
                    <dd className="text-foreground">{formatInr(subtotalInr)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Currency</dt>
                    <dd className="text-foreground">INR</dd>
                  </div>
                </dl>
                <div className="mt-4 flex justify-between font-display text-2xl">
                  <span>Subtotal</span>
                  <span>{formatInr(subtotalInr)}</span>
                </div>
                <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
                  Shipping destination, configurable zone rates, customs/import-duty disclosure, and
                  Razorpay checkout will be completed in the upcoming checkout step.
                </p>
              </aside>
            </div>
          )}
        </div>
      </main>
      <SiteFooter
        brandName="Discovering Roots"
        footerText="Saving and preserving the Pashmina crafting tradition of Basohali, Jammu & Kashmir."
      />
    </>
  );
}
