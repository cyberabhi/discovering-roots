import "@tanstack/react-start/server-only";

import {
  CATALOGUE_SHAWLS,
  findCatalogueShawlBySlug,
  normalizeAvailabilityStatus,
  normalizeCollectionCategory,
  type CatalogueImage,
  type CatalogueShawl,
} from "@/data/catalogue";
import { createPreviewClient, createPublishedClient } from "./client";
import { hasValidPreviewSession } from "./content.server";
import { readSanityEnv, type SanityEnv } from "./env";
import { imageUrl } from "./image";
import { COLLECTION_PAGE_QUERY, COLLECTION_SHAWLS_QUERY, SHAWL_BY_SLUG_QUERY } from "./queries";
import type { CmsImage } from "./types";

export interface CmsCatalogueShawl {
  _id: string;
  productId?: string | null;
  category?: string | null;
  title?: string | null;
  subtitle?: string | null;
  slug?: string | null;
  description?: string | null;
  priceInr?: number | null;
  dimensions?: string | null;
  dimensionsStructured?: {
    width?: number | null;
    height?: number | null;
    unit?: "in" | "m" | "cm" | null;
  } | null;
  materials?: string[] | null;
  colors?: string[] | null;
  weaveTechnique?: string | null;
  embroideryDetails?: string | null;
  designerCredit?: string | null;
  careInstructions?: string | null;
  shippingInfo?: string | null;
  featured?: boolean | null;
  editorialAvailability?: string | null;
  needsOwnerConfirmation?: boolean | null;
  publicationStatus?: "draft" | "published" | "archived" | null;
  editorialNotes?: string | null;
  filterTags?: {
    naturalShades?: boolean | null;
    twoToneWeaves?: boolean | null;
    embroideredPieces?: boolean | null;
    chusMish?: boolean | null;
  } | null;
  mainImage?: CmsImage | null;
  gallery?: (CmsImage | null)[] | null;
  artisans?: ({ _id: string; displayName?: string | null; role?: string | null } | null)[] | null;
}

export interface CmsCollectionMeta {
  _id: string;
  title?: string | null;
  subtitle?: string | null;
  editorialIntro?: string | null;
  seasonOrEdition?: string | null;
}

export interface CollectionHeaderMeta {
  eyebrow: string;
  title: string;
  intro: string;
}

export interface CatalogueLoadResult {
  source: "sanity" | "catalogue-draft";
  preview: boolean;
  notice: string | null;
  collection: CollectionHeaderMeta;
  shawls: CatalogueShawl[];
}

const DEFAULT_COLLECTION_HEADER: CollectionHeaderMeta = {
  eyebrow: "Basohali Pashmina Archive · Editions",
  title: "Woven one at a time, each piece stands alone.",
  intro:
    "Every shawl in this edition is photographed in natural daylight and issued as a single physical piece (quantity one). Prices are stated in Indian Rupees (INR) for Indian and international collectors.",
};

export interface SingleShawlLoadResult {
  source: "sanity" | "catalogue-draft";
  preview: boolean;
  shawl: CatalogueShawl | null;
}

function mapCmsImage(
  img: CmsImage | null | undefined,
  env: SanityEnv,
  fallbackAlt: string,
  viewType: CatalogueImage["viewType"],
  width: number,
): CatalogueImage | undefined {
  if (!img) return undefined;
  const src = imageUrl(env, img, width);
  if (!src) return undefined;
  return {
    src,
    alt: img.alt?.trim() || fallbackAlt,
    caption: img.caption?.trim() || fallbackAlt,
    viewType,
  };
}

export function mapCmsShawlToCatalogue(
  raw: CmsCatalogueShawl,
  env: SanityEnv,
): CatalogueShawl | null {
  const slug = raw.slug?.trim();
  const title = raw.title?.trim();
  if (!slug || !title) return null;

  const fallback = findCatalogueShawlBySlug(slug);
  const priceInr = typeof raw.priceInr === "number" ? raw.priceInr : fallback?.priceInr;
  const mainImage =
    mapCmsImage(raw.mainImage, env, `${title} — full shawl`, "hanging", 1600) ??
    fallback?.mainImage;
  if (!mainImage) return null;

  const cmsGallery = (raw.gallery ?? [])
    .map((g, index) =>
      mapCmsImage(
        g,
        env,
        `${title} — view ${index + 1}`,
        index === 0 ? "drape" : index === 1 ? "detail" : "folded",
        1400,
      ),
    )
    .filter((img): img is CatalogueImage => Boolean(img));

  const verifiedArtisanNames = (raw.artisans ?? [])
    .map((a) => a?.displayName?.trim())
    .filter((name): name is string => Boolean(name));
  const designer = raw.designerCredit?.trim() || fallback?.artisanCredits?.designer;
  const artisan = verifiedArtisanNames.join(", ") || fallback?.artisanCredits?.artisan;

  const rawWidth = raw.dimensionsStructured?.width ?? fallback?.dimensions.width ?? 0;
  const rawHeight = raw.dimensionsStructured?.height ?? fallback?.dimensions.height ?? 0;
  const rawUnit =
    raw.dimensionsStructured?.unit === "m" || raw.dimensionsStructured?.unit === "cm"
      ? raw.dimensionsStructured.unit
      : (fallback?.dimensions.unit ?? "in");

  const embroideryDetails = raw.embroideryDetails?.trim() || fallback?.embroideryDetails;
  const reviewNote = raw.editorialNotes?.trim() || fallback?.reviewNote;

  return {
    productId: raw.productId?.trim() || fallback?.productId || raw._id,
    slug,
    pdfPage: fallback?.pdfPage ?? 0,
    category: raw.category
      ? normalizeCollectionCategory(raw.category)
      : (fallback?.category ?? "traditional-choices"),
    availabilityStatus: raw.editorialAvailability
      ? normalizeAvailabilityStatus(raw.editorialAvailability)
      : (fallback?.availabilityStatus ?? "available"),
    title,
    subtitle: raw.subtitle?.trim() || fallback?.subtitle || raw.weaveTechnique?.trim() || "",
    editorialDescription: raw.description?.trim() || fallback?.editorialDescription || "",
    ...(typeof priceInr === "number" ? { priceInr } : {}),
    dimensions: {
      raw: raw.dimensions?.trim() || fallback?.dimensions.raw || "",
      width: rawWidth,
      height: rawHeight,
      unit: rawUnit,
    },
    material: raw.materials?.filter(Boolean) ?? fallback?.material ?? [],
    colors: raw.colors?.filter(Boolean) ?? fallback?.colors ?? [],
    weaveTechnique: raw.weaveTechnique?.trim() || fallback?.weaveTechnique || "Handwoven Pashmina",
    ...(embroideryDetails ? { embroideryDetails } : {}),
    artisanCredits: {
      ...(designer ? { designer } : {}),
      ...(artisan ? { artisan } : {}),
      ...(fallback?.artisanCredits?.duration ? { duration: fallback.artisanCredits.duration } : {}),
      verified: Boolean(designer || verifiedArtisanNames.length > 0),
      ...(fallback?.artisanCredits?.note ? { note: fallback.artisanCredits.note } : {}),
    },
    careInstructions: raw.careInstructions?.trim() || fallback?.careInstructions || "",
    shippingSummary: raw.shippingInfo?.trim() || fallback?.shippingSummary || "",
    mainImage,
    gallery: cmsGallery.length > 0 ? cmsGallery : (fallback?.gallery ?? []),
    filters: {
      naturalShades: raw.filterTags?.naturalShades ?? fallback?.filters.naturalShades ?? false,
      twoToneWeaves: raw.filterTags?.twoToneWeaves ?? fallback?.filters.twoToneWeaves ?? false,
      embroideredPieces:
        raw.filterTags?.embroideredPieces ?? fallback?.filters.embroideredPieces ?? false,
      chusMish: raw.filterTags?.chusMish ?? fallback?.filters.chusMish ?? false,
    },
    isFeaturedSpotlight: raw.featured ?? fallback?.isFeaturedSpotlight ?? false,
    editorialStatus: raw.publicationStatus === "published" ? "published" : "draft",
    needsOwnerConfirmation: raw.needsOwnerConfirmation ?? fallback?.needsOwnerConfirmation ?? false,
    ...(reviewNote ? { reviewNote } : {}),
  };
}

export async function loadCollectionShawls(
  options: {
    cookieHeader?: string | null;
    allowPreview?: boolean;
    env?: SanityEnv;
  } = {},
): Promise<CatalogueLoadResult> {
  const env = options.env ?? readSanityEnv();
  if (!env.configured) {
    return {
      source: "catalogue-draft",
      preview: false,
      notice: "Showing initial PDF archive editions (Sanity CMS not configured).",
      collection: DEFAULT_COLLECTION_HEADER,
      shawls: CATALOGUE_SHAWLS,
    };
  }

  const preview =
    options.allowPreview === false
      ? false
      : await hasValidPreviewSession(env, options.cookieHeader);

  try {
    const client = preview ? createPreviewClient(env) : createPublishedClient(env);
    const [docs, collectionDoc] = await Promise.all([
      client.fetch<CmsCatalogueShawl[]>(COLLECTION_SHAWLS_QUERY, { preview }),
      client.fetch<CmsCollectionMeta | null>(COLLECTION_PAGE_QUERY, { preview }),
    ]);
    const collection: CollectionHeaderMeta = {
      eyebrow:
        collectionDoc?.seasonOrEdition?.trim() ||
        collectionDoc?.subtitle?.trim() ||
        DEFAULT_COLLECTION_HEADER.eyebrow,
      title: collectionDoc?.title?.trim() || DEFAULT_COLLECTION_HEADER.title,
      intro: collectionDoc?.editorialIntro?.trim() || DEFAULT_COLLECTION_HEADER.intro,
    };
    const mapped = (docs ?? [])
      .map((doc) => mapCmsShawlToCatalogue(doc, env))
      .filter((item): item is CatalogueShawl => Boolean(item));

    if (mapped.length > 0) {
      return {
        source: "sanity",
        preview,
        notice: preview
          ? "Draft preview active — showing draft and published shawls from Sanity."
          : null,
        collection,
        shawls: mapped,
      };
    }

    return {
      source: "catalogue-draft",
      preview,
      notice: preview
        ? "No draft or published shawls found in Sanity yet; showing local PDF catalogue drafts."
        : "Showing initial PDF catalogue drafts pending Sanity publication.",
      collection,
      shawls: CATALOGUE_SHAWLS,
    };
  } catch (error) {
    console.error("[sanity] collection fetch failed", error);
    return {
      source: "catalogue-draft",
      preview,
      notice: "Showing local PDF catalogue drafts (CMS unavailable).",
      collection: DEFAULT_COLLECTION_HEADER,
      shawls: CATALOGUE_SHAWLS,
    };
  }
}

export async function loadCollectionShawlBySlug(options: {
  slug: string;
  cookieHeader?: string | null;
  allowPreview?: boolean;
  env?: SanityEnv;
}): Promise<SingleShawlLoadResult> {
  const env = options.env ?? readSanityEnv();
  const fallback = findCatalogueShawlBySlug(options.slug) ?? null;
  if (!env.configured) {
    return { source: "catalogue-draft", preview: false, shawl: fallback };
  }

  const preview =
    options.allowPreview === false
      ? false
      : await hasValidPreviewSession(env, options.cookieHeader);

  try {
    const client = preview ? createPreviewClient(env) : createPublishedClient(env);
    const doc = await client.fetch<CmsCatalogueShawl | null>(SHAWL_BY_SLUG_QUERY, {
      slug: options.slug,
      preview,
    });
    const mapped = doc ? mapCmsShawlToCatalogue(doc, env) : null;
    if (mapped) {
      return { source: "sanity", preview, shawl: mapped };
    }
    return { source: "catalogue-draft", preview, shawl: fallback };
  } catch (error) {
    console.error("[sanity] single shawl fetch failed", error);
    return { source: "catalogue-draft", preview, shawl: fallback };
  }
}
