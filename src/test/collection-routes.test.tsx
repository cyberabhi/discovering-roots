import { QueryClient } from "@tanstack/react-query";
import { RouterProvider, createMemoryHistory, createRouter } from "@tanstack/react-router";
import { act, fireEvent, render, renderHook, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  CATALOGUE_SHAWLS,
  TRADITIONAL_CATALOGUE_SHAWLS,
  filterCatalogueShawls,
  findCatalogueShawlBySlug,
} from "@/data/catalogue";
import { COLLECTORS_SHAWLS } from "@/data/collectors";
import { MASTERWORKS_SHAWLS } from "@/data/masterworks";
import { BagProvider, useBag } from "@/lib/bag";
import { formatInr } from "@/lib/format";
import { mapCmsShawlToCatalogue } from "@/lib/sanity/catalogue.server";
import { routeTree } from "@/routeTree.gen";

vi.mock("@/lib/catalogue.functions", async () => {
  const { queryOptions } = await import("@tanstack/react-query");
  return {
    getCollectionShawls: vi.fn(),
    getCollectionShawlBySlug: vi.fn(),
    collectionShawlsQuery: (scope: "published" | "preview" = "published") =>
      queryOptions({
        queryKey: ["collection-shawls", scope],
        queryFn: async () => ({
          source: "catalogue-draft" as const,
          preview: scope === "preview",
          notice: null,
          collection: {
            eyebrow: "Basohali Pashmina Archive · Editions",
            title: "Woven one at a time, each piece stands alone.",
            intro: "Every shawl is photographed in natural daylight.",
          },
          shawls: CATALOGUE_SHAWLS,
        }),
      }),
    collectionShawlQuery: (slug: string, scope: "published" | "preview" = "published") =>
      queryOptions({
        queryKey: ["collection-shawl", slug, scope],
        queryFn: async () => ({
          source: "catalogue-draft" as const,
          preview: scope === "preview",
          shawl: findCatalogueShawlBySlug(slug) ?? null,
        }),
      }),
  };
});

describe("Editorial shawl catalogue and bag", () => {
  it("preserves all Traditional Choices, Masterworks, and Collector's Pieces PDF catalogue entries", () => {
    expect(TRADITIONAL_CATALOGUE_SHAWLS).toHaveLength(8);
    expect(MASTERWORKS_SHAWLS).toHaveLength(24);
    expect(COLLECTORS_SHAWLS).toHaveLength(10);
    expect(CATALOGUE_SHAWLS).toHaveLength(42);
    expect(findCatalogueShawlBySlug("the-barati")?.priceInr).toBe(250000);
    expect(findCatalogueShawlBySlug("natural-two-tone-chus-mish-52x110")?.dimensions.raw).toBe(
      '52" × 110"',
    );
    expect(findCatalogueShawlBySlug("natural-two-tone-chus-mish-48x90")?.dimensions.raw).toBe(
      '48" × 90"',
    );
    expect(findCatalogueShawlBySlug("madder-natural-beige-chus-mish")?.dimensions.raw).toBe(
      '150" × 90"',
    );
    expect(findCatalogueShawlBySlug("madder-natural-beige-chus-mish")?.needsOwnerConfirmation).toBe(
      true,
    );
    expect(findCatalogueShawlBySlug("mw-stole-haldi-the-golden-ritual")?.dimensions.raw).toBe(
      "72 cm × 200 cm",
    );
    expect(findCatalogueShawlBySlug("mw-shawl-naturally-grey-quietly-rare")?.dimensions.raw).toBe(
      "1 m × 2 m",
    );
  });

  it("formats INR using Indian numbering and filters pieces accurately", () => {
    expect(formatInr(250000)).toBe("₹2,50,000");
    expect(formatInr(65000)).toBe("₹65,000");

    expect(filterCatalogueShawls(TRADITIONAL_CATALOGUE_SHAWLS, "all")).toHaveLength(8);
    expect(filterCatalogueShawls(TRADITIONAL_CATALOGUE_SHAWLS, "natural-shades")).toHaveLength(8);
    expect(filterCatalogueShawls(TRADITIONAL_CATALOGUE_SHAWLS, "two-tone-weaves")).toHaveLength(6);
    expect(filterCatalogueShawls(TRADITIONAL_CATALOGUE_SHAWLS, "embroidered-pieces")).toHaveLength(
      5,
    );
    expect(filterCatalogueShawls(TRADITIONAL_CATALOGUE_SHAWLS, "chus-mish")).toHaveLength(7);
  });

  it("prevents duplicate bag entries for a unique quantity-1 shawl", () => {
    window.localStorage?.clear?.();
    const { result } = renderHook(() => useBag(), { wrapper: BagProvider });

    const sample = {
      productId: "dr-shawl-03",
      slug: "the-barati",
      title: "The Barati",
      subtitle: "Double-sided embroidery",
      priceInr: 250000,
      dimensions: '48" × 95"',
      imageSrc: "/images/collection/page-04/img-01.jpg",
      imageAlt: "The Barati",
    };

    act(() => {
      expect(result.current.addItem(sample)).toEqual({ added: true });
    });
    act(() => {
      expect(result.current.addItem(sample)).toEqual({
        added: false,
        reason: "already_in_bag",
      });
    });
    expect(result.current.count).toBe(1);
    expect(result.current.subtotalInr).toBe(250000);
  });

  it("matches collection, product detail, and bag routes", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    expect(router.matchRoutes("/collection").map((m) => m.routeId)).toContain("/collection/");
    expect(router.matchRoutes("/collection/the-barati").map((m) => m.routeId)).toContain(
      "/collection/$slug",
    );
    expect(router.matchRoutes("/bag").map((m) => m.routeId)).toContain("/bag");
  });

  it("renders collection categories, size/colour/availability filters, and omits 1 of 1 badges", async () => {
    const router = createRouter({
      routeTree,
      context: { queryClient: new QueryClient() },
      history: createMemoryHistory({ initialEntries: ["/collection"] }),
    });
    await router.load();
    render(<RouterProvider router={router} />);

    expect(await screen.findByText("Showing 42 of 42 unique pieces")).toBeVisible();
    expect(screen.queryByText(/1 of 1/i)).not.toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Traditional Choices (8)" })).toBeVisible();
    expect(screen.getByRole("tab", { name: "Masterworks (24)" })).toBeVisible();
    expect(screen.getByRole("tab", { name: "Collector's Pieces (10)" })).toBeVisible();

    fireEvent.click(screen.getByRole("tab", { name: "Masterworks (24)" }));
    expect(screen.getByText("Showing 24 of 42 unique pieces")).toBeVisible();

    fireEvent.change(screen.getByLabelText("Filter by size"), {
      target: { value: "72 cm × 200 cm" },
    });
    expect(screen.getByText("Showing 14 of 42 unique pieces")).toBeVisible();

    fireEvent.click(screen.getByRole("tab", { name: "Collector's Pieces (10)" }));
    expect(screen.getByText("Showing 10 of 42 unique pieces")).toBeVisible();

    fireEvent.click(screen.getByRole("tab", { name: "Traditional Choices (8)" }));
    fireEvent.click(screen.getByRole("button", { name: "Embroidered Pieces" }));
    fireEvent.change(screen.getByLabelText("Filter by size"), { target: { value: '48" × 95"' } });
    expect(screen.getByText("Showing 1 of 42 unique pieces")).toBeVisible();
  });

  it("omits the Draft review badge on /collection once a shawl is published", async () => {
    const catalogueFn = await import("@/lib/catalogue.functions");
    const publishedShawl = {
      ...TRADITIONAL_CATALOGUE_SHAWLS[1]!,
      editorialStatus: "published" as const,
      needsOwnerConfirmation: true,
    };
    const spy = vi.spyOn(catalogueFn, "collectionShawlsQuery").mockImplementationOnce(
      () =>
        ({
          queryKey: ["collection-shawls", "published-test"],
          queryFn: async () => ({
            source: "sanity" as const,
            preview: false,
            notice: null,
            collection: {
              eyebrow: "Basohali Pashmina Archive",
              title: "Woven one at a time.",
              intro: "Natural light plates.",
            },
            shawls: [publishedShawl],
          }),
        }) as unknown as ReturnType<typeof catalogueFn.collectionShawlsQuery>,
    );

    const router = createRouter({
      routeTree,
      context: { queryClient: new QueryClient() },
      history: createMemoryHistory({ initialEntries: ["/collection"] }),
    });
    await router.load();
    render(<RouterProvider router={router} />);

    expect(await screen.findByText(publishedShawl.title)).toBeVisible();
    expect(screen.queryByText(/Draft review/i)).not.toBeInTheDocument();
    spy.mockRestore();
  });

  it("renders The Barati editorial spotlight and verified credits", async () => {
    const router = createRouter({
      routeTree,
      context: { queryClient: new QueryClient() },
      history: createMemoryHistory({ initialEntries: ["/collection/the-barati"] }),
    });
    await router.load();
    render(<RouterProvider router={router} />);

    expect(
      await screen.findByRole("heading", { name: "The Barati — Woven Embroidered Art Piece" }),
    ).toBeVisible();
    expect(screen.getAllByText(/Designed by Rajni Sharma/).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(/Handcrafted by Jyoti Devi/).length).toBeGreaterThanOrEqual(1);
    expect(
      screen.getByRole("heading", {
        name: "Two faces of one celebration, stitch by stitch.",
      }),
    ).toBeVisible();
  });

  it("maps Sanity shawls even when optional priceInr is not yet set", () => {
    const mapped = mapCmsShawlToCatalogue(
      {
        _id: "b0573072",
        title: "Devotion",
        slug: "devotion",
        publicationStatus: "published",
        mainImage: {
          asset: { _ref: "image-a7bb940d93fc0d52405216c843db0ed76c1c93e3-4160x6240-jpg" },
          alt: "4patta-shawal",
        },
      },
      {
        configured: true,
        projectId: "1md6mwa7",
        dataset: "production",
        apiVersion: "2025-02-19",
        readToken: undefined,
        previewSecret: undefined,
        missing: [],
        invalid: [],
      },
    );

    expect(mapped).not.toBeNull();
    expect(mapped?.title).toBe("Devotion");
    expect(mapped?.priceInr).toBeUndefined();
    expect(mapped?.mainImage.src).toContain("https://cdn.sanity.io/images/1md6mwa7/production/");
  });
});
