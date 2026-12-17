import { createServerFn } from "@tanstack/react-start";
import { getRequest, setResponseHeader } from "@tanstack/react-start/server";
import { queryOptions } from "@tanstack/react-query";
import { z } from "zod";
import type { CatalogueLoadResult, SingleShawlLoadResult } from "@/lib/sanity/catalogue.server";

export const getCollectionShawls = createServerFn({ method: "GET" })
  .validator(
    z.object({
      scope: z.enum(["published", "preview"]),
    }),
  )
  .handler(async ({ data }): Promise<string> => {
    setResponseHeader("Cache-Control", "private, no-store, max-age=0");
    setResponseHeader("Vary", "Cookie");
    const { loadCollectionShawls } = await import("@/lib/sanity/catalogue.server");
    const request = getRequest();
    const result = await loadCollectionShawls({
      cookieHeader: request.headers.get("cookie"),
      allowPreview: data.scope === "preview",
    });
    return JSON.stringify(result);
  });

export const getCollectionShawlBySlug = createServerFn({ method: "GET" })
  .validator(
    z.object({
      slug: z.string().min(1).max(160),
      scope: z.enum(["published", "preview"]),
    }),
  )
  .handler(async ({ data }): Promise<string> => {
    setResponseHeader("Cache-Control", "private, no-store, max-age=0");
    setResponseHeader("Vary", "Cookie");
    const { loadCollectionShawlBySlug } = await import("@/lib/sanity/catalogue.server");
    const request = getRequest();
    const result = await loadCollectionShawlBySlug({
      slug: data.slug,
      cookieHeader: request.headers.get("cookie"),
      allowPreview: data.scope === "preview",
    });
    return JSON.stringify(result);
  });

export function collectionShawlsQuery(scope: "published" | "preview" = "published") {
  return queryOptions({
    queryKey: ["collection-shawls", scope],
    queryFn: async (): Promise<CatalogueLoadResult> =>
      JSON.parse(await getCollectionShawls({ data: { scope } })),
    staleTime: 0,
  });
}

export function collectionShawlQuery(slug: string, scope: "published" | "preview" = "published") {
  return queryOptions({
    queryKey: ["collection-shawl", slug, scope],
    queryFn: async (): Promise<SingleShawlLoadResult> =>
      JSON.parse(await getCollectionShawlBySlug({ data: { slug, scope } })),
    staleTime: 0,
  });
}
