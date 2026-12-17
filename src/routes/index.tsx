import { useEffect } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { siteContentQuery } from "@/lib/content.functions";
import { SiteHeader } from "@/components/site/SiteHeader";
import { HeroSection } from "@/components/site/HeroSection";
import { EmbroideredJourney } from "@/components/site/EmbroideredJourney";
import {
  OriginSection,
  ArtisansSection,
  ShawlDetailGallery,
  PreservationSection,
  SiteFooter,
} from "@/components/site/Sections";

interface IndexSearch {
  preview?: 1;
  previewError?: "unavailable";
}

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): IndexSearch => {
    const preview = search["preview"] === 1 || search["preview"] === "1";
    const validatedSearch: IndexSearch = {
      ...(preview ? { preview: 1 } : {}),
      ...(search["previewError"] === "unavailable" ? { previewError: "unavailable" } : {}),
    };

    return validatedSearch;
  },
  loaderDeps: ({ search }) => ({ preview: search.preview === 1 }),
  loader: ({ context, deps }) =>
    context.queryClient.fetchQuery(siteContentQuery(deps.preview ? "preview" : "published")),
  head: () => ({
    meta: [
      { title: "Discovering Roots — The Making of Handmade Pashmina" },
      {
        name: "description",
        content:
          "A heritage archive following the thread of authentic handmade Pashmina through eight hand processes, from Changthang pasture to the loom.",
      },
      { property: "og:title", content: "Discovering Roots — A thread that carries generations" },
      {
        property: "og:description",
        content: "Follow the embroidered thread through the eight chapters of handmade Pashmina.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const content = Route.useLoaderData();
  const { previewError } = Route.useSearch();

  useEffect(() => {
    if (typeof window === "undefined") return;
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    const navEntries =
      typeof window.performance?.getEntriesByType === "function"
        ? (window.performance.getEntriesByType("navigation") as PerformanceNavigationTiming[])
        : [];
    const isReload = navEntries[0]?.type === "reload";
    if (isReload) {
      if (window.location.hash) {
        window.history.replaceState(
          null,
          "",
          `${window.location.pathname}${window.location.search}`,
        );
      }
      window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    }
  }, []);

  return (
    <>
      {previewError && (
        <div
          role="alert"
          className="fixed inset-x-0 top-16 z-[60] flex items-center justify-center gap-3 bg-slate px-4 py-3 text-center text-sm text-paper"
        >
          <span>Draft preview could not be activated. The published site is shown instead.</span>
          <a href="/" className="font-semibold underline underline-offset-2">
            Continue without preview
          </a>
        </div>
      )}
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:bg-paper focus:p-3"
      >
        Skip to content
      </a>
      <SiteHeader
        brandName={content.settings.brandName}
        navigation={content.settings.navigation}
        previewMode={content.preview}
      />
      <main id="main">
        <HeroSection
          hero={content.settings.hero}
          shawl={content.shawl}
          storySection={content.settings.storySection}
        />
        <OriginSection origin={content.settings.originSection} />
        {content.chapters.length > 0 ? (
          <EmbroideredJourney
            chapters={content.chapters}
            journeyCanvasBackground={content.settings.journeyCanvasBackground}
            previewNotice={content.preview ? content.notice : null}
          />
        ) : (
          content.preview && (
            <section id="craft" className="border-t border-border px-5 py-20 md:px-10">
              <p className="eyebrow !text-sky">Editorial preview</p>
              {content.notice && (
                <p role="status" className="mt-4 max-w-3xl border-l-2 border-sky pl-4 text-sm">
                  {content.notice}
                </p>
              )}
              <h2 className="mt-4 max-w-3xl text-4xl leading-tight md:text-6xl">
                No reviewable chapter drafts are available.
              </h2>
            </section>
          )
        )}
        <ArtisansSection
          chapters={content.chapters}
          artisans={content.artisans}
          previewMode={content.preview}
        />
        <ShawlDetailGallery
          shawl={content.shawl}
          collectionShawls={content.collectionShawls}
          previewMode={content.preview}
        />
        <PreservationSection cta={content.settings.cta} />
      </main>
      <SiteFooter brandName={content.settings.brandName} footerText={content.settings.footerText} />
    </>
  );
}
