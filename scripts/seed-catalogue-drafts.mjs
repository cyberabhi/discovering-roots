/**
 * Idempotent Sanity catalogue seed script.
 * Uploads all extracted PDF shawl photographs (deduplicated by filename) and
 * creates/fills all 8 shawl documents, plus collection, craftTechnique, story,
 * siteSettings commerce notices, and draft artisan records — strictly as DRAFTS
 * (publicationStatus: "draft") until the owner reviews and publishes in /studio.
 *
 * Uses `setIfMissing` so re-running populates empty fields/images without
 * overwriting existing editorial edits in Sanity Studio.
 *
 * Usage:
 *   SANITY_API_WRITE_TOKEN=<editor-token> node scripts/seed-catalogue-drafts.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { createClient } from "@sanity/client";

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  for (const line of fs.readFileSync(filePath, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed
      .slice(eq + 1)
      .trim()
      .replace(/^['"]|['"]$/g, "");
    if (!process.env[key]) process.env[key] = val;
  }
}

loadEnvFile(path.resolve(process.cwd(), ".env"));

const projectId = process.env.SANITY_PROJECT_ID || process.env.VITE_SANITY_PROJECT_ID;
const dataset = process.env.SANITY_DATASET || process.env.VITE_SANITY_DATASET || "production";
const apiVersion = process.env.SANITY_API_VERSION || "2025-02-19";
const token = process.env.SANITY_API_WRITE_TOKEN || process.env.SANITY_AUTH_TOKEN;

if (!projectId) {
  console.error("Missing SANITY_PROJECT_ID in environment or .env");
  process.exit(1);
}
if (!token) {
  console.error(
    "Missing SANITY_API_WRITE_TOKEN. Create an Editor token at https://sanity.io/manage (API -> Tokens) and run:\n" +
      '  SANITY_API_WRITE_TOKEN="<your-token>" npm run seed:catalogue',
  );
  process.exit(1);
}

const client = createClient({
  projectId,
  dataset,
  apiVersion,
  token,
  useCdn: false,
});

const DEFAULT_CARE =
  "Air gently in shade after wear. Dry-clean only with a specialist textile conservator; store folded in breathable unbleached muslin away from direct light and moisture.";

const DEFAULT_SHIPPING =
  "Dispatched from Jammu & Kashmir in archival muslin packaging. Domestic India and international shipping rates are configured per destination; international orders may incur local customs duties upon import.";

const SHAWL_DRAFTS = [
  {
    productId: "dr-shawl-01",
    slug: "naturally-beautiful-madder-ivory",
    title: "Naturally Beautiful — Madder & Ivory",
    subtitle: "Natural beige Pashmina & Madder-dyed carrot border in Chus-Mish weave",
    description:
      "The shawl retains the natural beige tone of the finest Pashmina fibre, preserving the warmth and character of the original goat fibre. The rich carrot-toned yarn is hand-dyed using Madder, a traditional botanical dye known for its deep, earthy hues. Our master weaver has brought these two natural tones together through the Chus-Mish weave, a distinctive diamond weave that creates subtle depth, texture, and movement across the shawl.",
    priceInr: 65000,
    dimensions: '48" × 90"',
    dimensionsStructured: { width: 48, height: 90, unit: "in" },
    materials: [
      "100% Hand-spun Pashmina (Changthangi goat undercoat)",
      "Botanical Madder root hand-dyed yarn",
    ],
    colors: ["Natural Beige", "Madder Carrot"],
    weaveTechnique: "Chus-Mish (Diamond weave)",
    techniqueId: "craftTechnique-chus-mish",
    filterTags: {
      naturalShades: true,
      twoToneWeaves: true,
      embroideredPieces: false,
      chusMish: true,
    },
    featured: false,
    needsOwnerConfirmation: false,
    images: [
      "public/images/collection/page-02/img-01.jpg",
      "public/images/collection/page-02/img-03.jpg",
      "public/images/collection/page-02/img-02.jpg",
      "public/images/collection/page-02/img-04.jpg",
    ],
  },
  {
    productId: "dr-shawl-02",
    slug: "chus-mish-two-tone-diamond",
    title: "Chus-Mish Two-Tone Diamond",
    subtitle: "Untreated ivory-beige and Madder carrot Pashmina in Chus-Mish weave",
    description:
      "Two naturally expressive hues come together: untreated ivory-beige Pashmina and a warm carrot shade, coloured by hand with the botanical dye Madder. Guided by generations of weaving knowledge, our master artisan employs the traditional Chus-Mish technique, shaping an intricate diamond pattern through the interplay of both tones.",
    priceInr: 78000,
    dimensions: '48" × 104"',
    dimensionsStructured: { width: 48, height: 104, unit: "in" },
    materials: ["100% Untreated ivory-beige Pashmina", "Botanical Madder hand-dyed carrot yarn"],
    colors: ["Ivory-Beige", "Warm Carrot (Madder)"],
    weaveTechnique: "Chus-Mish (Diamond weave)",
    techniqueId: "craftTechnique-chus-mish",
    filterTags: {
      naturalShades: true,
      twoToneWeaves: true,
      embroideredPieces: false,
      chusMish: true,
    },
    featured: false,
    needsOwnerConfirmation: true,
    editorialNotes: "Working title assigned from editorial brief; PDF page 3 is untitled.",
    images: [
      "public/images/collection/page-03/img-02.jpg",
      "public/images/collection/page-03/img-01.jpg",
      "public/images/collection/page-03/img-03.jpg",
      "public/images/collection/page-03/img-04.jpg",
    ],
  },
  {
    productId: "dr-shawl-03",
    slug: "the-barati",
    title: "The Barati — Woven Embroidered Art Piece",
    subtitle: "Designed by Rajni Sharma · Handcrafted by Jyoti Devi · Double-sided embroidery",
    description:
      "Created in natural white Pashmina with a delicate beige border, this exceptional work carries the warmth of a Punjabi wedding — the laughter, the music, the gathering of loved ones, and the anticipation of a new beginning. Inspired by the timeless Barati, the embroidered procession unfolds as a story of celebration, love, and belonging. Each figure has been brought to life by Jyoti Devi over nearly three months of dedicated handwork. Designed by Rajni Sharma.",
    priceInr: 250000,
    dimensions: '48" × 95"',
    dimensionsStructured: { width: 48, height: 95, unit: "in" },
    materials: ["Natural white Pashmina", "Delicate beige and Madder-toned border yarns"],
    colors: ["Natural White", "Delicate Beige", "Madder Rust"],
    weaveTechnique: "Hand-woven Pashmina with Chus-Mish border weave",
    techniqueId: "craftTechnique-basohali-embroidery",
    embroideryDetails:
      "Rare double-sided hand embroidery depicting the Barati wedding procession; nearly three months of dedicated handwork.",
    designerCredit: "Rajni Sharma",
    artisanIds: ["artisan-jyoti-devi"],
    filterTags: {
      naturalShades: true,
      twoToneWeaves: false,
      embroideredPieces: true,
      chusMish: true,
    },
    featured: true,
    needsOwnerConfirmation: false,
    editorialNotes:
      "PDF page 4 supplies four natural-light plates; upload procession close-up plates if desired.",
    images: [
      "public/images/collection/page-04/img-01.jpg",
      "public/images/collection/page-04/img-02.jpg",
      "public/images/collection/page-04/img-03.jpg",
      "public/images/collection/page-04/img-04.jpg",
    ],
  },
  {
    productId: "dr-shawl-04",
    slug: "natural-grey-beige-heirloom",
    title: "Natural Grey & Beige Heirloom",
    subtitle: "Soft grey and warm beige natural Pashmina with delicate hand embroidery",
    description:
      "Woven from two naturally occurring Pashmina tones — soft grey and warm beige, each drawn from the natural fibre, this shawl carries an understated elegance. Delicate hand embroidery traces the surface, adding a vintage, heirloom character while preserving the softness and lightness that evoke the feel of a Toosh shawl.",
    priceInr: 90000,
    dimensions: '50" × 110"',
    dimensionsStructured: { width: 50, height: 110, unit: "in" },
    materials: ["100% Natural soft grey and warm beige Pashmina"],
    colors: ["Soft Grey", "Warm Beige"],
    weaveTechnique: "Chus-Mish (Diamond weave)",
    techniqueId: "craftTechnique-chus-mish",
    embroideryDetails: "Delicate hand embroidery tracing the surface.",
    filterTags: {
      naturalShades: true,
      twoToneWeaves: true,
      embroideredPieces: true,
      chusMish: true,
    },
    featured: false,
    needsOwnerConfirmation: true,
    editorialNotes: "Working title assigned from editorial brief; PDF page 5 is untitled.",
    images: [
      "public/images/collection/page-05/img-02.jpg",
      "public/images/collection/page-05/img-01.jpg",
      "public/images/collection/page-05/img-03.jpg",
      "public/images/collection/page-05/img-04.jpg",
    ],
  },
  {
    productId: "dr-shawl-05",
    slug: "the-journey-ombre-embroidered",
    title: "The Journey — Ombré Embroidered Shawl",
    subtitle: "Three natural Pashmina shades & blended fourth tone with craft-journey motifs",
    description:
      "Crafted from three natural Pashmina shades, with a fourth tone created by delicately blending two colours, this shawl reveals a soft, seamless ombré effect across its surface. The embroidery tells a story of the hands and lives behind Pashmina — from raw fibre to the finest shawl.",
    priceInr: 90000,
    dimensions: "1 m × 2 m",
    dimensionsStructured: { width: 1, height: 2, unit: "m" },
    materials: ["100% Natural undyed Pashmina in three shades plus a blended fourth tone"],
    colors: ["Natural Ivory", "Natural Grey-Taupe", "Blended Ombré"],
    weaveTechnique: "Hand-woven seamless ombré check",
    techniqueId: "craftTechnique-basohali-embroidery",
    embroideryDetails: "Narrative hand embroidery depicting the Pashmina craft journey.",
    filterTags: {
      naturalShades: true,
      twoToneWeaves: false,
      embroideredPieces: true,
      chusMish: false,
    },
    featured: false,
    needsOwnerConfirmation: true,
    editorialNotes: "Working title assigned from editorial brief; PDF page 6 is untitled.",
    images: [
      "public/images/collection/page-06/img-01.jpg",
      "public/images/collection/page-06/img-02.jpg",
      "public/images/collection/page-06/img-04.jpg",
      "public/images/collection/page-06/img-03.jpg",
    ],
  },
  {
    productId: "dr-shawl-06",
    slug: "natural-two-tone-chus-mish-52x110",
    title: 'Natural Two-Tone Chus-Mish (52" × 110")',
    subtitle: "Natural grey & beige Pashmina with dainty embroidery in Chus-Mish weave",
    description:
      "Made with two natural colour yarns, grey and beige, derived from the goat. Adorned with dainty embroidery to enhance the beauty of the shawl and give it a vintage look, and it feels like wearing a Toosh shawl. Our master weaver used his skills and created a 'chus-mish' weave (Diamond weave) for this two-colour exquisite shawl.",
    priceInr: 80000,
    dimensions: '52" × 110"',
    dimensionsStructured: { width: 52, height: 110, unit: "in" },
    materials: ["100% Natural grey and beige Pashmina"],
    colors: ["Natural Grey", "Natural Beige"],
    weaveTechnique: "Chus-Mish (Diamond weave)",
    techniqueId: "craftTechnique-chus-mish",
    embroideryDetails: "Dainty hand embroidery giving a vintage Toosh-like handfeel.",
    filterTags: {
      naturalShades: true,
      twoToneWeaves: true,
      embroideredPieces: true,
      chusMish: true,
    },
    featured: false,
    needsOwnerConfirmation: true,
    editorialNotes:
      'PDF pages 7 and 8 share identical descriptive copy and INR 80,000 price with different dimensions (52" × 110" vs 48" × 90") and photographs. Confirm SKU identity before publishing.',
    images: [
      "public/images/collection/page-07/img-01.jpg",
      "public/images/collection/page-07/img-02.jpg",
      "public/images/collection/page-07/img-04.jpg",
      "public/images/collection/page-07/img-03.jpg",
    ],
  },
  {
    productId: "dr-shawl-07",
    slug: "natural-two-tone-chus-mish-48x90",
    title: 'Natural Two-Tone Chus-Mish (48" × 90")',
    subtitle: "Two-colour Chus-Mish shawl with dainty embroidery (PDF p.8)",
    description:
      "Made with two natural colour yarns, grey and beige, derived from the goat. Adorned with dainty embroidery to enhance the beauty of the shawl and give it a vintage look, and it feels like wearing a Toosh shawl. Our master weaver used his skills and created a 'chus-mish' weave (Diamond weave) for this two-colour exquisite shawl.",
    priceInr: 80000,
    dimensions: '48" × 90"',
    dimensionsStructured: { width: 48, height: 90, unit: "in" },
    materials: ["100% Natural Pashmina"],
    colors: ["Natural Grey", "Natural Beige (PDF copy)"],
    weaveTechnique: "Chus-Mish (Diamond weave)",
    techniqueId: "craftTechnique-chus-mish",
    embroideryDetails: "Dainty hand embroidery giving a vintage Toosh-like handfeel.",
    filterTags: {
      naturalShades: true,
      twoToneWeaves: true,
      embroideredPieces: true,
      chusMish: true,
    },
    featured: false,
    needsOwnerConfirmation: true,
    editorialNotes:
      'PDF page 8 repeats page 7 copy at 48" × 90" while photos show warm ochre and rust-toned border stripes. Confirm distinct title, copy, and SKU before publishing.',
    images: [
      "public/images/collection/page-08/img-02.jpg",
      "public/images/collection/page-08/img-01.jpg",
      "public/images/collection/page-08/img-03.jpg",
      "public/images/collection/page-08/img-04.jpg",
    ],
  },
  {
    productId: "dr-shawl-08",
    slug: "madder-natural-beige-chus-mish",
    title: "Madder & Natural Beige Chus-Mish",
    subtitle: 'Two-colour Chus-Mish wrap (PDF p.9 · listed size 150" × 90")',
    description:
      "Made with natural beige colour derived from the goat. The carrot colour yarn made with hand dye using herb 'Madder'. Our master weaver used his skills and created 'chus-mish' weave (Diamond weave) for this two colour exquisite shawl.",
    priceInr: 70000,
    dimensions: '150" × 90"',
    dimensionsStructured: { width: 150, height: 90, unit: "in" },
    materials: ["100% Natural beige Pashmina", "Madder hand-dyed yarn (per PDF)"],
    colors: ["Natural Beige", "Madder Carrot (PDF copy)"],
    weaveTechnique: "Chus-Mish (Diamond weave)",
    techniqueId: "craftTechnique-chus-mish",
    filterTags: {
      naturalShades: true,
      twoToneWeaves: true,
      embroideredPieces: false,
      chusMish: true,
    },
    featured: false,
    needsOwnerConfirmation: true,
    editorialNotes:
      'Flagged for owner review: PDF page 9 lists 150" × 90" (unusually large) and mentions Madder carrot yarn while photos show taupe stripes. Confirm dimensions and imagery before publishing.',
    images: [
      "public/images/collection/page-09/img-02.jpg",
      "public/images/collection/page-09/img-01.jpg",
      "public/images/collection/page-09/img-03.jpg",
      "public/images/collection/page-09/img-04.jpg",
    ],
  },
];

const assetCache = new Map();

async function ensureImageAsset(relPath, alt, caption) {
  const normalizedFilename = relPath
    .replace(/^public\/images\/collection\//, "")
    .replace(/\//g, "-");
  let assetId = assetCache.get(normalizedFilename);
  if (!assetId) {
    const existing = await client.fetch(
      `*[_type == "sanity.imageAsset" && originalFilename == $filename][0]{ _id }`,
      { filename: normalizedFilename },
    );
    if (existing?._id) {
      assetId = existing._id;
    } else {
      const fullPath = path.resolve(process.cwd(), relPath);
      const stream = fs.createReadStream(fullPath);
      const asset = await client.assets.upload("image", stream, {
        filename: normalizedFilename,
      });
      assetId = asset._id;
    }
    assetCache.set(normalizedFilename, assetId);
  }
  return {
    _type: "documentaryImage",
    asset: { _type: "reference", _ref: assetId },
    alt,
    caption,
    credit: "Discovering Roots Catalogue Archive",
  };
}

async function upsertDraftFields(docId, docType, fields) {
  const draftId = `drafts.${docId}`;
  const existing = await client.fetch(`*[_id in [$docId, $draftId]][0]{ _id }`, {
    docId,
    draftId,
  });
  if (!existing) {
    await client.createIfNotExists({ _id: draftId, _type: docType, ...fields });
    console.log(`  created draft: ${draftId}`);
    return draftId;
  }
  await client.patch(existing._id).setIfMissing(fields).commit();
  console.log(`  patched missing fields: ${existing._id}`);
  return existing._id;
}

async function main() {
  console.log("Seeding Sanity draft catalogue into", projectId, dataset);

  const chusMishImage = await ensureImageAsset(
    "public/images/collection/page-03/img-03.jpg",
    "Close-up of traditional Chus-Mish diamond weave in natural Pashmina",
    "Chus-Mish diamond weave structure",
  );
  const embroideryImage = await ensureImageAsset(
    "public/images/collection/page-06/img-04.jpg",
    "Close-up of hand embroidery on natural Pashmina",
    "Hand embroidery detail",
  );
  const coverImage = await ensureImageAsset(
    "public/images/collection/page-01/img-01.jpg",
    "Hand-spun Pashmina yarn hanks wound on traditional wooden swifts",
    "Preparing hand-spun Pashmina hanks in Basohali",
  );
  const collectionHeroImage = await ensureImageAsset(
    "public/images/collection/page-04/img-01.jpg",
    "The Barati woven embroidered Pashmina art piece draped in natural daylight",
    "Basohali Oversize Wraps — Edition I",
  );

  await upsertDraftFields("craftTechnique-chus-mish", "craftTechnique", {
    title: "Chus-Mish (Diamond Weave)",
    slug: { _type: "slug", current: "chus-mish-diamond-weave" },
    region: "Basohali, Jammu & Kashmir",
    summary:
      "A traditional diamond-patterned handloom weave bringing together natural or botanically dyed Pashmina yarns for subtle depth and movement.",
    heroImage: chusMishImage,
    publicationStatus: "draft",
  });

  await upsertDraftFields("craftTechnique-basohali-embroidery", "craftTechnique", {
    title: "Basohali Double-Sided & Narrative Embroidery",
    slug: { _type: "slug", current: "basohali-double-sided-embroidery" },
    region: "Basohali, Jammu & Kashmir",
    summary:
      "Stitch-by-stitch needlework bringing storytelling compositions and heirloom borders to life on fine handwoven Pashmina.",
    heroImage: embroideryImage,
    publicationStatus: "draft",
  });

  await upsertDraftFields("artisan-jyoti-devi", "artisanProfile", {
    displayName: "Jyoti Devi",
    role: "Hand Embroidery Artisan",
    location: "Basohali, Jammu & Kashmir",
    consentStatus: "pending",
    quoteConsent: false,
    publicationStatus: "draft",
    editorialNotes:
      "Named in PDF page 4 for The Barati. Confirm consent before publishing profile.",
  });

  const shawlRefs = [];
  for (const item of SHAWL_DRAFTS) {
    const docId = `shawl-${item.productId}`;
    shawlRefs.push({
      _key: item.productId,
      _type: "reference",
      _ref: docId,
      _weak: true,
    });

    const uploaded = [];
    for (let i = 0; i < item.images.length; i += 1) {
      const img = await ensureImageAsset(
        item.images[i],
        `${item.title} — photograph ${i + 1}`,
        i === 0 ? "Full view" : `Detail plate ${i}`,
      );
      uploaded.push({ ...img, _key: `${item.productId}-img-${i + 1}` });
    }

    await upsertDraftFields(docId, "shawl", {
      productId: item.productId,
      title: item.title,
      subtitle: item.subtitle,
      slug: { _type: "slug", current: item.slug },
      description: item.description,
      priceInr: item.priceInr,
      dimensions: item.dimensions,
      dimensionsStructured: item.dimensionsStructured,
      materials: item.materials,
      colors: item.colors,
      weaveTechnique: item.weaveTechnique,
      craftTechniqueRef: {
        _type: "reference",
        _ref: item.techniqueId,
        _weak: true,
      },
      collectionRef: {
        _type: "reference",
        _ref: "collection-basohali-wraps",
        _weak: true,
      },
      ...(item.embroideryDetails ? { embroideryDetails: item.embroideryDetails } : {}),
      ...(item.designerCredit ? { designerCredit: item.designerCredit } : {}),
      ...(item.artisanIds
        ? {
            artisans: item.artisanIds.map((id) => ({
              _key: id,
              _type: "reference",
              _ref: id,
              _weak: true,
            })),
          }
        : {}),
      careInstructions: DEFAULT_CARE,
      shippingInfo: DEFAULT_SHIPPING,
      filterTags: item.filterTags,
      featured: item.featured,
      editorialAvailability: "availableForCatalogue",
      needsOwnerConfirmation: item.needsOwnerConfirmation,
      publicationStatus: "draft",
      ...(item.editorialNotes ? { editorialNotes: item.editorialNotes } : {}),
      mainImage: uploaded[0],
      gallery: uploaded.slice(1),
    });
  }

  await upsertDraftFields("collection-basohali-wraps", "collection", {
    title: "Woven one at a time, each piece stands alone.",
    slug: { _type: "slug", current: "basohali-oversize-wraps" },
    subtitle: "Basohali Oversize Wraps · Edition I",
    seasonOrEdition: "Basohali Pashmina Archive · Editions",
    editorialIntro:
      "Every shawl in this edition is photographed in natural daylight and issued as a single physical piece (quantity one). Prices are stated in Indian Rupees (INR) for Indian and international collectors.",
    heroImage: collectionHeroImage,
    shawls: shawlRefs,
    publicationStatus: "draft",
  });

  await upsertDraftFields("story-basohali-pashmina", "story", {
    title: "Saving and Preserving the Pashmina Crafting Tradition of Basohali, Jammu & Kashmir",
    slug: { _type: "slug", current: "preserving-basohali-pashmina" },
    eyebrow: "Discovering Roots · Basohali",
    summary:
      "Discovering Roots is a journey back to where the story of true Pashmina begins — in the hands of people, in the wisdom of generations, and in the quiet traditions of Basohali, Jammu & Kashmir.",
    coverImage,
    relatedShawls: shawlRefs,
    publicationStatus: "draft",
  });

  const existingSettings = await client.fetch(
    `*[_id in ["siteSettings", "drafts.siteSettings"]]{ _id }`,
  );
  const commerceDefaults = {
    commerce: {
      inrCheckoutNotice: "All prices are listed and charged in INR.",
      internationalCustomsNotice:
        "International shipments may be subject to destination customs duties, import taxes, and clearance fees payable by the recipient.",
      defaultCareInstructions: DEFAULT_CARE,
      defaultShippingSummary: DEFAULT_SHIPPING,
    },
  };
  if (existingSettings.length > 0) {
    for (const s of existingSettings) {
      await client.patch(s._id).setIfMissing(commerceDefaults).commit();
      console.log(`  patched commerce notices on ${s._id}`);
    }
  }

  console.log(
    "Draft catalogue seed complete. Open /studio to review, replace images if needed, and publish.",
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
