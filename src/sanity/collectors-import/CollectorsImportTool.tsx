import { useCallback, useEffect, useState } from "react";
import { useClient, useCurrentUser, type SanityClient, type Tool } from "sanity";
import { COLLECTORS_SHAWLS } from "@/data/collectors";
import { hasEditorialWriteAccess } from "@/sanity/access";

const API_VERSION = "2025-02-19";

interface ImportStatusDoc {
  _id: string;
}

function normalizedAssetName(src: string): string {
  if (src.startsWith("/images/collectors/")) {
    return `cp-${src.replace(/^\/images\/collectors\//, "").replace(/\//g, "-")}`;
  }
  return src.replace(/^\/images\//, "").replace(/\//g, "-");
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
  await client
    .patch(existing._id)
    .set({ category: "collectors-pieces" })
    .setIfMissing(fields)
    .commit();
  return "patched";
}

export function CollectorsImportTool(_props: { tool: Tool }) {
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
        ids: COLLECTORS_SHAWLS.map((s) => s.productId),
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
          Only Sanity users with the Administrator or Editor role can import Collector&apos;s Pieces
          drafts and upload assets.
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
      appendLog(
        `Starting Collector's Pieces PDF import (${COLLECTORS_SHAWLS.length} rare editions)…`,
      );

      for (const item of COLLECTORS_SHAWLS) {
        const docId = `shawl-${item.productId}`;
        appendLog(`Uploading images for ${item.title} (${item.productId})…`);

        const allImages = [item.mainImage, ...item.gallery];
        const uploaded = [];
        for (let i = 0; i < allImages.length; i += 1) {
          const img = allImages[i]!;
          const asset = await ensureBrowserImageAsset(client, cache, img.src, img.alt, img.caption);
          uploaded.push({ ...asset, _key: `${item.productId}-img-${i + 1}` });
        }

        const action = await upsertDraft(client, docId, "shawl", {
          productId: item.productId,
          category: "collectors-pieces",
          title: item.title,
          subtitle: item.subtitle,
          slug: { _type: "slug", current: item.slug },
          description: item.editorialDescription,
          dimensions: item.dimensions.raw,
          dimensionsStructured: {
            width: item.dimensions.width,
            height: item.dimensions.height,
            unit: item.dimensions.unit,
          },
          materials: item.material,
          colors: item.colors,
          weaveTechnique: item.weaveTechnique,
          ...(item.embroideryDetails ? { embroideryDetails: item.embroideryDetails } : {}),
          ...(item.artisanCredits?.designer
            ? { designerCredit: item.artisanCredits.designer }
            : {}),
          ...(item.artisanCredits?.note ? { provenance: item.artisanCredits.note } : {}),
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
        appendLog(`Collector's Piece ${item.productId} (${item.title}): ${action} draft.`);
      }

      appendLog(
        "Done! Open Structure → Collection → Collector's Pieces to review each piece, add INR pricing, and publish.",
      );
      await refreshStatus();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to import Collector's Pieces drafts.");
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
        <h1 className="mt-2 text-2xl font-semibold">
          Import Collector&apos;s Pieces PDF Drafts &amp; Photos
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          Uploads extracted Collector&apos;s Pieces photographs into Sanity Assets (deduplicated)
          and populates <strong>Collection → Collector&apos;s Pieces</strong> with all{" "}
          <strong>{COLLECTORS_SHAWLS.length} archival editions</strong> (7 shawls · 1 m × 2 m, and 3
          stoles · 72 cm × 200 cm) as <strong>drafts</strong>. Existing edits and prices are
          preserved using <code>setIfMissing</code> (while ensuring re-categorized stoles move
          cleanly to Collector&apos;s Pieces), and nothing is auto-published.
        </p>
      </div>

      <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm">
        <p>
          Signed in as: <strong>{currentUser?.name || currentUser?.email || "Editor"}</strong>
        </p>
        {existingCount !== null && (
          <p className="mt-1 text-slate-600">
            Collector&apos;s Pieces currently in Sanity: <strong>{existingCount}</strong> of{" "}
            {COLLECTORS_SHAWLS.length}
          </p>
        )}
      </div>

      <button
        type="button"
        onClick={() => void handleImport()}
        disabled={running}
        className="rounded-md bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-50"
      >
        {running
          ? "Uploading photos & creating Collector's Pieces drafts…"
          : "Import Collector's Pieces PDF & Upload Photos"}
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
