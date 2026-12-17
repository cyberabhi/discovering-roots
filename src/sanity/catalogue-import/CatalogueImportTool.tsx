import { useCallback, useEffect, useState } from "react";
import { useClient, useCurrentUser, type SanityClient, type Tool } from "sanity";
import { CATALOGUE_SHAWLS } from "@/data/catalogue";
import { hasEditorialWriteAccess } from "@/sanity/access";

const API_VERSION = "2025-02-19";

interface ImportStatusDoc {
  _id: string;
}

function normalizedAssetName(src: string): string {
  return src.replace(/^\/images\/collection\//, "").replace(/\//g, "-");
}

async function ensureBrowserImageAsset(
  client: SanityClient,
  cache: Map<string, string>,
  src: string,
  alt: string,
  caption: string,
) {
  const filename = normalizedAssetName(src);
  let assetId = cache.get(filename);
  if (!assetId) {
    const existing = await client.fetch<{ _id: string } | null>(
      `*[_type == "sanity.imageAsset" && originalFilename == $filename][0]{ _id }`,
      { filename },
    );
    if (existing?._id) {
      assetId = existing._id;
    } else {
      const response = await fetch(src);
      if (!response.ok) {
        throw new Error(`Could not load ${src} (${response.status})`);
      }
      const blob = await response.blob();
      const uploaded = await client.assets.upload("image", blob, { filename });
      assetId = uploaded._id;
    }
    cache.set(filename, assetId);
  }
  return {
    _type: "documentaryImage",
    asset: { _type: "reference", _ref: assetId },
    alt,
    caption,
    credit: "Discovering Roots Catalogue Archive",
  };
}

async function upsertDraft(
  client: SanityClient,
  docId: string,
  docType: string,
  fields: Record<string, unknown>,
): Promise<"created" | "patched"> {
  const draftId = `drafts.${docId}`;
  const existing = await client.fetch<ImportStatusDoc | null>(
    `*[_id in [$docId, $draftId]][0]{ _id }`,
    { docId, draftId },
  );
  if (!existing) {
    await client.createIfNotExists({ _id: draftId, _type: docType, ...fields });
    return "created";
  }
  await client.patch(existing._id).setIfMissing(fields).commit();
  return "patched";
}

export function CatalogueImportTool(_props: { tool: Tool }) {
  const currentUser = useCurrentUser();
  const canWrite = hasEditorialWriteAccess(currentUser);
  const client = useClient({ apiVersion: API_VERSION });

  const [existingCount, setExistingCount] = useState<number | null>(null);
  const [running, setRunning] = useState(false);
  const [logs, setLogs] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  const appendLog = useCallback((line: string) => {
    setLogs((prev) => [...prev, line]);
  }, []);

  const refreshStatus = useCallback(async () => {
    if (!canWrite) return;
    try {
      const count = await client.fetch<number>(`count(*[_type == "shawl" && productId in $ids])`, {
        ids: CATALOGUE_SHAWLS.map((s) => s.productId),
      });
      setExistingCount(count);
    } catch {
      setExistingCount(null);
    }
  }, [canWrite, client]);

  useEffect(() => {
    void refreshStatus();
  }, [refreshStatus]);

  if (!canWrite) {
    return (
      <div className="mx-auto max-w-2xl p-8 text-sm text-slate-800">
        <h1 className="text-xl font-semibold">Editor permission required</h1>
        <p className="mt-2 text-slate-600">
          Only Sanity users with the Administrator or Editor role can import catalogue drafts and
          upload assets.
        </p>
      </div>
    );
  }

  const handleImport = async () => {
    setRunning(true);
    setError(null);
    setLogs([]);
    const cache = new Map<string, string>();

    try {
      appendLog("Uploading craft technique and collection cover images…");
      const chusMishImage = await ensureBrowserImageAsset(
        client,
        cache,
        "/images/collection/page-03/img-03.jpg",
        "Close-up of traditional Chus-Mish diamond weave in natural Pashmina",
        "Chus-Mish diamond weave structure",
      );
      const embroideryImage = await ensureBrowserImageAsset(
        client,
        cache,
        "/images/collection/page-06/img-04.jpg",
        "Close-up of hand embroidery on natural Pashmina",
        "Hand embroidery detail",
      );
      const coverImage = await ensureBrowserImageAsset(
        client,
        cache,
        "/images/collection/page-01/img-01.jpg",
        "Hand-spun Pashmina yarn hanks wound on traditional wooden swifts",
        "Preparing hand-spun Pashmina hanks in Basohali",
      );
      const collectionHeroImage = await ensureBrowserImageAsset(
        client,
        cache,
        "/images/collection/page-04/img-01.jpg",
        "The Barati woven embroidered Pashmina art piece draped in natural daylight",
        "Basohali Oversize Wraps — Edition I",
      );

      await upsertDraft(client, "craftTechnique-chus-mish", "craftTechnique", {
        title: "Chus-Mish (Diamond Weave)",
        slug: { _type: "slug", current: "chus-mish-diamond-weave" },
        region: "Basohali, Jammu & Kashmir",
        summary:
          "A traditional diamond-patterned handloom weave bringing together natural or botanically dyed Pashmina yarns for subtle depth and movement.",
        heroImage: chusMishImage,
        publicationStatus: "draft",
      });
      await upsertDraft(client, "craftTechnique-basohali-embroidery", "craftTechnique", {
        title: "Basohali Double-Sided & Narrative Embroidery",
        slug: { _type: "slug", current: "basohali-double-sided-embroidery" },
        region: "Basohali, Jammu & Kashmir",
        summary:
          "Stitch-by-stitch needlework bringing storytelling compositions and heirloom borders to life on fine handwoven Pashmina.",
        heroImage: embroideryImage,
        publicationStatus: "draft",
      });
      await upsertDraft(client, "artisan-jyoti-devi", "artisanProfile", {
        displayName: "Jyoti Devi",
        role: "Hand Embroidery Artisan",
        location: "Basohali, Jammu & Kashmir",
        consentStatus: "pending",
        quoteConsent: false,
        publicationStatus: "draft",
        editorialNotes:
          "Named in PDF page 4 for The Barati. Confirm consent before publishing profile.",
      });

      const shawlRefs: Array<{ _key: string; _type: "reference"; _ref: string; _weak: true }> = [];
      for (const item of CATALOGUE_SHAWLS) {
        const docId = `shawl-${item.productId}`;
        shawlRefs.push({ _key: item.productId, _type: "reference", _ref: docId, _weak: true });

        appendLog(`Uploading images for ${item.title}…`);
        const allImages = [item.mainImage, ...item.gallery];
        const uploaded = [];
        for (let i = 0; i < allImages.length; i += 1) {
          const img = allImages[i]!;
          const asset = await ensureBrowserImageAsset(client, cache, img.src, img.alt, img.caption);
          uploaded.push({ ...asset, _key: `${item.productId}-img-${i + 1}` });
        }

        const techniqueId = item.filters.chusMish
          ? "craftTechnique-chus-mish"
          : "craftTechnique-basohali-embroidery";

        const action = await upsertDraft(client, docId, "shawl", {
          productId: item.productId,
          title: item.title,
          subtitle: item.subtitle,
          slug: { _type: "slug", current: item.slug },
          description: item.editorialDescription,
          priceInr: item.priceInr,
          dimensions: item.dimensions.raw,
          dimensionsStructured: {
            width: item.dimensions.width,
            height: item.dimensions.height,
            unit: item.dimensions.unit,
          },
          materials: item.material,
          colors: item.colors,
          weaveTechnique: item.weaveTechnique,
          craftTechniqueRef: { _type: "reference", _ref: techniqueId, _weak: true },
          collectionRef: { _type: "reference", _ref: "collection-basohali-wraps", _weak: true },
          ...(item.embroideryDetails ? { embroideryDetails: item.embroideryDetails } : {}),
          ...(item.artisanCredits?.designer
            ? { designerCredit: item.artisanCredits.designer }
            : {}),
          ...(item.productId === "dr-shawl-03"
            ? {
                artisans: [
                  {
                    _key: "artisan-jyoti-devi",
                    _type: "reference",
                    _ref: "artisan-jyoti-devi",
                    _weak: true,
                  },
                ],
              }
            : {}),
          careInstructions: item.careInstructions,
          shippingInfo: item.shippingSummary,
          filterTags: item.filters,
          featured: item.isFeaturedSpotlight,
          editorialAvailability: "availableForCatalogue",
          needsOwnerConfirmation: item.needsOwnerConfirmation,
          publicationStatus: "draft",
          ...(item.reviewNote ? { editorialNotes: item.reviewNote } : {}),
          mainImage: uploaded[0],
          gallery: uploaded.slice(1),
        });
        appendLog(`Shawl ${item.productId} (${item.title}): ${action} draft.`);
      }

      const collectionAction = await upsertDraft(
        client,
        "collection-basohali-wraps",
        "collection",
        {
          title: "Woven one at a time, each piece stands alone.",
          slug: { _type: "slug", current: "basohali-oversize-wraps" },
          subtitle: "Basohali Oversize Wraps · Edition I",
          seasonOrEdition: "Basohali Pashmina Archive · Editions",
          editorialIntro:
            "Every shawl in this edition is photographed in natural daylight and issued as a single physical piece (quantity one). Prices are stated in Indian Rupees (INR) for Indian and international collectors.",
          heroImage: collectionHeroImage,
          shawls: shawlRefs,
          publicationStatus: "draft",
        },
      );
      appendLog(`Collection Basohali Oversize Wraps: ${collectionAction} draft.`);

      await upsertDraft(client, "story-basohali-pashmina", "story", {
        title: "Saving and Preserving the Pashmina Crafting Tradition of Basohali, Jammu & Kashmir",
        slug: { _type: "slug", current: "preserving-basohali-pashmina" },
        eyebrow: "Discovering Roots · Basohali",
        summary:
          "Discovering Roots is a journey back to where the story of true Pashmina begins — in the hands of people, in the wisdom of generations, and in the quiet traditions of Basohali, Jammu & Kashmir.",
        coverImage,
        relatedShawls: shawlRefs,
        publicationStatus: "draft",
      });

      const settingsDocs = await client.fetch<ImportStatusDoc[]>(
        `*[_id in ["siteSettings", "drafts.siteSettings"]]{ _id }`,
      );
      for (const s of settingsDocs) {
        await client
          .patch(s._id)
          .setIfMissing({
            commerce: {
              inrCheckoutNotice: "All prices are listed and charged in INR.",
              internationalCustomsNotice:
                "International shipments may be subject to destination customs duties, import taxes, and clearance fees payable by the recipient.",
              defaultCareInstructions: CATALOGUE_SHAWLS[0]?.careInstructions ?? "",
              defaultShippingSummary: CATALOGUE_SHAWLS[0]?.shippingSummary ?? "",
            },
          })
          .commit();
      }

      appendLog(
        "Done! Open Structure → Collections, Shawl Catalogue, Craft Techniques, and Editorial Stories to review, replace any images, and publish.",
      );
      await refreshStatus();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to import catalogue drafts.");
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6 p-8 text-slate-900">
      <div>
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-slate-500">
          Discovering Roots · Studio Importer
        </p>
        <h1 className="mt-2 text-2xl font-semibold">Import PDF Catalogue Drafts & Photos</h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          Uploads the 33 extracted catalogue photographs directly into Sanity Assets (deduplicated)
          and populates <strong>Shawl Catalogue</strong> (8 shawls), <strong>Collections</strong>,{" "}
          <strong>Craft Techniques</strong>, <strong>Editorial Stories</strong>, and{" "}
          <strong>Artisan Stories</strong> as <strong>drafts</strong>. Existing edits are preserved
          using <code>setIfMissing</code>, and nothing is auto-published.
        </p>
      </div>

      <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm">
        <p>
          Signed in as: <strong>{currentUser?.name || currentUser?.email || "Editor"}</strong>
        </p>
        {existingCount !== null && (
          <p className="mt-1 text-slate-600">
            Catalogue shawls currently in Sanity: <strong>{existingCount}</strong> of{" "}
            {CATALOGUE_SHAWLS.length}
          </p>
        )}
      </div>

      <button
        type="button"
        onClick={() => void handleImport()}
        disabled={running}
        className="rounded-md bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-50"
      >
        {running ? "Uploading photos & creating drafts…" : "Import PDF Drafts & Upload Photos"}
      </button>

      {error && (
        <div
          role="alert"
          className="rounded-md border border-red-300 bg-red-50 p-3 text-sm text-red-800"
        >
          {error}
        </div>
      )}

      {logs.length > 0 && (
        <pre className="max-h-80 overflow-auto rounded-md border border-slate-200 bg-white p-4 text-xs leading-relaxed text-slate-700">
          {logs.join("\n")}
        </pre>
      )}
    </div>
  );
}
