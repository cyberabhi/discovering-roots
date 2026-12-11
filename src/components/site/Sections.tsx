import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { chapters, type Chapter } from "@/data/chapters";
import type { ArtisanView, ShawlView, SiteSettingsView } from "@/lib/sanity/types";
import { cn } from "@/lib/utils";
import { MediaSlot } from "./MediaSlot";

export function OriginSection({
  origin,
}: {
  origin?: SiteSettingsView["originSection"];
} = {}) {
  return (
    <section id="origin" aria-labelledby="origin-title" className="weave border-t border-border">
      <div className="mx-auto grid max-w-[1440px] gap-10 px-5 py-20 md:grid-cols-12 md:px-10 md:py-28">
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

const ARTISANS_PER_PAGE = 8;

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

  const specializations = Array.from(
    new Set(people.map((p) => p.craftRole).filter((r): r is string => Boolean(r))),
  );
  const [selectedRole, setSelectedRole] = useState<string>("All");
  const [page, setPage] = useState(0);
  const [activeArtisan, setActiveArtisan] = useState<ArtisanCardData | null>(null);

  const filtered =
    selectedRole === "All" ? people : people.filter((p) => p.craftRole === selectedRole);
  const totalPages = Math.max(1, Math.ceil(filtered.length / ARTISANS_PER_PAGE));
  const safePage = Math.min(page, totalPages - 1);
  const visible = filtered.slice(
    safePage * ARTISANS_PER_PAGE,
    safePage * ARTISANS_PER_PAGE + ARTISANS_PER_PAGE,
  );

  useEffect(() => {
    setPage(0);
  }, [selectedRole]);

  useEffect(() => {
    if (!activeArtisan) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveArtisan(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeArtisan]);

  return (
    <section id="artisans" aria-labelledby="artisans-title" className="border-t border-border">
      <div className="mx-auto max-w-[1440px] px-5 py-20 md:px-10 md:py-28">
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
          {people.length > 0 && (
            <p className="eyebrow shrink-0 text-muted-foreground">
              {filtered.length} {filtered.length === 1 ? "Artisan" : "Artisans"}
            </p>
          )}
        </div>

        {specializations.length > 1 && (
          <div
            role="tablist"
            aria-label="Filter artisans by craft"
            className="mt-8 flex flex-wrap gap-2 border-b border-border pb-4"
          >
            {["All", ...specializations].map((role) => {
              const active = selectedRole === role;
              return (
                <button
                  key={role}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedRole(role)}
                  className={cn(
                    "border px-3.5 py-1.5 eyebrow transition-colors",
                    active
                      ? "border-foreground bg-foreground !text-paper"
                      : "border-border text-muted-foreground hover:border-foreground hover:text-foreground",
                  )}
                >
                  {role}
                </button>
              );
            })}
          </div>
        )}

        {previewMode && people.length === 0 && (
          <p role="status" className="mt-5 max-w-xl text-sm text-muted-foreground">
            No consented artisan profiles are included in these drafts.
          </p>
        )}

        <ul className="mt-12 grid grid-cols-1 gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {visible.map((person) => {
            const hasDetails = Boolean(person.biography || person.personalStory || person.voice);
            return (
              <li key={person.key} className="group flex flex-col">
                <button
                  type="button"
                  onClick={() => setActiveArtisan(person)}
                  className="text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4"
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
                  <h3 className="mt-1.5 font-display text-2xl leading-snug text-foreground">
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
              </li>
            );
          })}
        </ul>

        {totalPages > 1 && (
          <div className="mt-12 flex items-center justify-between border-t border-border pt-6">
            <p className="eyebrow text-muted-foreground">
              Page {safePage + 1} of {totalPages}
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={safePage === 0}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                aria-label="Previous artisans"
                className="border border-border p-2 transition-colors hover:border-foreground disabled:opacity-35"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                disabled={safePage >= totalPages - 1}
                onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                aria-label="Next artisans"
                className="border border-border p-2 transition-colors hover:border-foreground disabled:opacity-35"
              >
                <ChevronRight size={16} />
              </button>
            </div>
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

export function ShawlDetailGallery({ shawl }: { shawl: ShawlView | null }) {
  const detailLabels = [
    ["Fringe detail", "Placeholder for macro of hand-finished fringe"],
    ["Embroidery macro", "Placeholder for macro of hand embroidery"],
    ["Weave texture", "Placeholder for tactile weave texture crop"],
  ] as const;

  return (
    <section
      id="authenticity"
      aria-labelledby="shawl-title"
      className="border-t border-border bg-cashmere/40"
    >
      <div className="mx-auto max-w-[1440px] px-5 py-20 md:px-10 md:py-28">
        <div className="grid gap-6 md:grid-cols-12">
          <div className="md:col-span-4">
            <p className="eyebrow">Authenticity · The finished shawl</p>
            <h2 id="shawl-title" className="mt-4 text-4xl leading-tight md:text-5xl">
              {shawl?.title ?? "The cloth, complete."}
            </h2>
            <p className="mt-6 leading-relaxed text-muted-foreground">
              {shawl?.description ??
                shawl?.provenance ??
                "Provenance note (draft): each piece documented here will be accompanied by the chapters and people behind it. Verified details to be added per piece."}
            </p>
            {shawl && (shawl.materials.length > 0 || shawl.dimensions || shawl.provenance) && (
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
          </div>
          <figure className="md:col-span-8 md:row-span-2">
            <MediaSlot
              kind="shawl"
              src={shawl?.mainImage?.src}
              label="Full drape photograph"
              alt={
                shawl?.mainImage?.alt ?? "Placeholder for the finished shawl in full-length drape"
              }
              className="aspect-[3/4] w-full md:aspect-[4/5]"
            />
            <figcaption className="mt-2 eyebrow">
              {shawl?.mainImage?.caption ?? "Plate III — Full drape"}
            </figcaption>
          </figure>
          <div className="grid grid-cols-3 gap-3 md:col-span-4 md:grid-cols-1 md:self-end">
            {detailLabels.map(([l, a], index) => {
              const image = shawl?.gallery[index];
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
      </div>
    </section>
  );
}

export function PreservationSection({ cta }: { cta: SiteSettingsView["cta"] }) {
  return (
    <section id="support" aria-labelledby="support-title" className="border-t border-border">
      <div className="mx-auto grid max-w-[1440px] gap-14 px-5 py-20 md:grid-cols-12 md:px-10 md:py-28">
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
