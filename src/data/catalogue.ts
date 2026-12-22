import { COLLECTORS_SHAWLS } from "./collectors";
import { MASTERWORKS_SHAWLS } from "./masterworks";

export type CollectionCategory = "traditional-choices" | "masterworks" | "collectors-pieces";

export type AvailabilityFilter = "all" | "available" | "out_of_stock";

export type CatalogueFilterKey =
  "all" | "natural-shades" | "two-tone-weaves" | "embroidered-pieces" | "chus-mish";

export type InventoryState = "available" | "reserved" | "sold";

export const COLLECTION_CATEGORIES: {
  key: CollectionCategory;
  label: string;
  description: string;
}[] = [
  {
    key: "traditional-choices",
    label: "Traditional Choices",
    description:
      "Hand-spun and handwoven Basohali pieces rooted in classic Chus-Mish and natural-fibre weaves.",
  },
  {
    key: "masterworks",
    label: "Masterworks",
    description:
      "Extended-duration weaving and intricate double-sided or narrative hand embroidery.",
  },
  {
    key: "collectors-pieces",
    label: "Collector's Pieces",
    description:
      "Rare archive editions and heirloom commissions preserved for discerning collectors.",
  },
];

export function normalizeCollectionCategory(value?: string | null): CollectionCategory {
  if (value === "masterworks" || value === "collectors-pieces") {
    return value;
  }
  return "traditional-choices";
}

export function normalizeAvailabilityStatus(
  editorialAvailability?: string | null,
): "available" | "out_of_stock" {
  if (
    editorialAvailability === "outOfStock" ||
    editorialAvailability === "archived" ||
    editorialAvailability === "exhibitionOnly"
  ) {
    return "out_of_stock";
  }
  return "available";
}

export interface CatalogueImage {
  src: string;
  alt: string;
  caption: string;
  viewType: "drape" | "hanging" | "detail" | "folded" | "styled";
}

export interface CatalogueShawl {
  /** Stable product identifier used across Sanity, inventory DB, and Razorpay orders. */
  productId: string;
  slug: string;
  pdfPage: number;
  category: CollectionCategory;
  availabilityStatus: "available" | "out_of_stock";
  title: string;
  subtitle: string;
  editorialDescription: string;
  priceInr?: number | undefined;
  dimensions: {
    raw: string;
    width: number;
    height: number;
    unit: "in" | "m" | "cm";
  };
  material: string[];
  colors: string[];
  weaveTechnique: string;
  embroideryDetails?: string;
  artisanCredits?: {
    designer?: string;
    artisan?: string;
    duration?: string;
    verified: boolean;
    note?: string;
  };
  careInstructions: string;
  shippingSummary: string;
  mainImage: CatalogueImage;
  gallery: CatalogueImage[];
  filters: {
    naturalShades: boolean;
    twoToneWeaves: boolean;
    embroideredPieces: boolean;
    chusMish: boolean;
  };
  isFeaturedSpotlight: boolean;
  editorialStatus: "draft" | "published";
  needsOwnerConfirmation: boolean;
  reviewNote?: string;
}

export const CATALOGUE_FILTERS: { key: CatalogueFilterKey; label: string }[] = [
  { key: "all", label: "All Pieces" },
  { key: "natural-shades", label: "Natural Shades" },
  { key: "two-tone-weaves", label: "Two-Tone Weaves" },
  { key: "embroidered-pieces", label: "Embroidered Pieces" },
  { key: "chus-mish", label: "Chus-Mish" },
];

const DEFAULT_CARE =
  "Air gently in shade after wear. Dry-clean only with a specialist textile conservator; store folded in breathable unbleached muslin away from direct light and moisture.";

const DEFAULT_SHIPPING =
  "Dispatched from Jammu & Kashmir in archival muslin packaging. Domestic India and international shipping rates are configured per destination; international orders may incur local customs duties upon import.";

/**
 * Initial 8 shawls extracted verbatim from the supplied 10-page catalogue PDF
 * ("09-12-2026 OVER SIZE WRAP.pdf"). Ambiguities (Pages 7 vs 8 and Page 9's
 * 150" x 90" size) are preserved and flagged for owner confirmation.
 */
export const TRADITIONAL_CATALOGUE_SHAWLS: CatalogueShawl[] = [
  {
    productId: "dr-shawl-01",
    slug: "naturally-beautiful-madder-ivory",
    pdfPage: 2,
    category: "traditional-choices",
    availabilityStatus: "available",
    title: "Naturally Beautiful — Madder & Ivory",
    subtitle: "Natural beige Pashmina & Madder-dyed carrot border in Chus-Mish weave",
    editorialDescription:
      "The shawl retains the natural beige tone of the finest Pashmina fibre, preserving the warmth and character of the original goat fibre. The rich carrot-toned yarn is hand-dyed using Madder, a traditional botanical dye known for its deep, earthy hues. Our master weaver has brought these two natural tones together through the Chus-Mish weave, a distinctive diamond weave that creates subtle depth, texture, and movement across the shawl.",
    priceInr: 65000,
    dimensions: { raw: '48" × 90"', width: 48, height: 90, unit: "in" },
    material: [
      "100% Hand-spun Pashmina (Changthangi goat undercoat)",
      "Botanical Madder root hand-dyed yarn",
    ],
    colors: ["Natural Beige", "Madder Carrot"],
    weaveTechnique: "Chus-Mish (Diamond weave)",
    artisanCredits: {
      verified: false,
      note: "Handwoven by Basohali master weavers; individual artisan attribution pending verification.",
    },
    careInstructions: DEFAULT_CARE,
    shippingSummary: DEFAULT_SHIPPING,
    mainImage: {
      src: "/images/collection/page-02/img-01.jpg",
      alt: "Natural beige Pashmina shawl with Madder carrot-toned border hanging full length in natural light",
      caption: "Full hanging view — natural beige weave with Madder border",
      viewType: "hanging",
    },
    gallery: [
      {
        src: "/images/collection/page-02/img-03.jpg",
        alt: "Naturally Beautiful Madder and Ivory shawl draped over an armchair by sunlit windows",
        caption: "Natural-light drape showing fluidity and border fall",
        viewType: "drape",
      },
      {
        src: "/images/collection/page-02/img-02.jpg",
        alt: "Close-up of hand-knotted fringe and Madder carrot-toned Chus-Mish border weave",
        caption: "Detail of Madder-dyed border and hand-finished fringe",
        viewType: "detail",
      },
      {
        src: "/images/collection/page-02/img-04.jpg",
        alt: "Folded view of the Naturally Beautiful Madder and Ivory Pashmina shawl",
        caption: "Folded profile highlighting border stripes and texture",
        viewType: "folded",
      },
    ],
    filters: {
      naturalShades: true,
      twoToneWeaves: true,
      embroideredPieces: false,
      chusMish: true,
    },
    isFeaturedSpotlight: false,
    editorialStatus: "draft",
    needsOwnerConfirmation: false,
  },
  {
    productId: "dr-shawl-02",
    slug: "chus-mish-two-tone-diamond",
    pdfPage: 3,
    category: "traditional-choices",
    availabilityStatus: "available",
    title: "Chus-Mish Two-Tone Diamond",
    subtitle: "Untreated ivory-beige and Madder carrot Pashmina in Chus-Mish weave",
    editorialDescription:
      "Two naturally expressive hues come together: untreated ivory-beige Pashmina and a warm carrot shade, coloured by hand with the botanical dye Madder. Guided by generations of weaving knowledge, our master artisan employs the traditional Chus-Mish technique, shaping an intricate diamond pattern through the interplay of both tones. The finely structured surface creates a subtle depth of colour and dimension.",
    priceInr: 78000,
    dimensions: { raw: '48" × 104"', width: 48, height: 104, unit: "in" },
    material: ["100% Untreated ivory-beige Pashmina", "Botanical Madder hand-dyed carrot yarn"],
    colors: ["Ivory-Beige", "Warm Carrot (Madder)"],
    weaveTechnique: "Chus-Mish (Diamond weave)",
    artisanCredits: {
      verified: false,
      note: "Handwoven by Basohali master weavers; individual artisan attribution pending verification.",
    },
    careInstructions: DEFAULT_CARE,
    shippingSummary: DEFAULT_SHIPPING,
    mainImage: {
      src: "/images/collection/page-03/img-02.jpg",
      alt: "Two-tone ivory-beige and Madder carrot Chus-Mish Pashmina shawl hanging full length",
      caption: "Full hanging view showing two-tone field composition",
      viewType: "hanging",
    },
    gallery: [
      {
        src: "/images/collection/page-03/img-01.jpg",
        alt: "Chus-Mish Two-Tone Diamond shawl draped in warm afternoon sunlight",
        caption: "Sunlit drape revealing warm Madder undertones",
        viewType: "drape",
      },
      {
        src: "/images/collection/page-03/img-03.jpg",
        alt: "Macro view of the Chus-Mish diamond weave structure and two-tone fringe",
        caption: "Chus-Mish diamond weave macro and selvedge transition",
        viewType: "detail",
      },
      {
        src: "/images/collection/page-03/img-04.jpg",
        alt: "Folded Chus-Mish Two-Tone Diamond shawl showing interplay of beige and carrot yarns",
        caption: "Folded view showing tonal contrast",
        viewType: "folded",
      },
    ],
    filters: {
      naturalShades: true,
      twoToneWeaves: true,
      embroideredPieces: false,
      chusMish: true,
    },
    isFeaturedSpotlight: false,
    editorialStatus: "draft",
    needsOwnerConfirmation: true,
    reviewNote: "Working title assigned from editorial brief; PDF page 3 has untitled prose.",
  },
  {
    productId: "dr-shawl-03",
    slug: "the-barati",
    pdfPage: 4,
    category: "traditional-choices",
    availabilityStatus: "available",
    title: "The Barati — Woven Embroidered Art Piece",
    subtitle: "Designed by Rajni Sharma · Handcrafted by Jyoti Devi · Double-sided embroidery",
    editorialDescription:
      "Created in natural white Pashmina with a delicate beige border, this exceptional work carries the warmth of a Punjabi wedding — the laughter, the music, the gathering of loved ones, and the anticipation of a new beginning. Inspired by the timeless Barati, the embroidered procession unfolds as a story of celebration, love, and belonging. Each figure has been brought to life by Jyoti Devi, whose needle follows the rhythm of tradition, stitch by stitch, over nearly three months of dedicated handwork. Designed by Rajni Sharma, the composition reimagines an old Punjabi tradition through a contemporary artistic lens. Its rare double-sided embroidery allows the story to be experienced with equal beauty on both sides.",
    priceInr: 250000,
    dimensions: { raw: '48" × 95"', width: 48, height: 95, unit: "in" },
    material: ["Natural white Pashmina", "Delicate beige and Madder-toned border yarns"],
    colors: ["Natural White", "Delicate Beige", "Madder Rust"],
    weaveTechnique: "Hand-woven Pashmina with Chus-Mish border weave",
    embroideryDetails:
      "Rare double-sided hand embroidery depicting the Barati wedding procession; nearly three months of dedicated needlework.",
    artisanCredits: {
      designer: "Rajni Sharma",
      artisan: "Jyoti Devi",
      duration: "Nearly three months of dedicated handwork",
      verified: true,
    },
    careInstructions: DEFAULT_CARE,
    shippingSummary:
      "Museum-grade archival wrapping and insured priority courier dispatch. Domestic India and international delivery zones are configurable prior to checkout.",
    mainImage: {
      src: "/images/collection/page-04/img-01.jpg",
      alt: "The Barati woven embroidered Pashmina art piece draped over a carved wooden chair in natural light",
      caption: "Full composition drape in natural daylight",
      viewType: "drape",
    },
    gallery: [
      {
        src: "/images/collection/page-04/img-02.jpg",
        alt: "Full hanging view of The Barati showing both faces of the Pashmina and delicate border",
        caption: "Full-length hanging view showing reversible face & border lines",
        viewType: "hanging",
      },
      {
        src: "/images/collection/page-04/img-03.jpg",
        alt: "Close-up of The Barati diamond weave, hand-knotted fringe, and rust border stripes",
        caption: "Macro study of weave geometry, fringe, and border work",
        viewType: "detail",
      },
      {
        src: "/images/collection/page-04/img-04.jpg",
        alt: "The Barati folded cleanly showing double-sided border finish and soft drape",
        caption: "Folded view highlighting reversible finish",
        viewType: "folded",
      },
    ],
    filters: {
      naturalShades: true,
      twoToneWeaves: false,
      embroideredPieces: true,
      chusMish: true,
    },
    isFeaturedSpotlight: true,
    editorialStatus: "draft",
    needsOwnerConfirmation: false,
    reviewNote:
      "PDF page 4 supplies these four natural-light plates; additional macro shots of the double-sided Barati figures can be added in Sanity Studio.",
  },
  {
    productId: "dr-shawl-04",
    slug: "natural-grey-beige-heirloom",
    pdfPage: 5,
    category: "traditional-choices",
    availabilityStatus: "available",
    title: "Natural Grey & Beige Heirloom",
    subtitle: "Soft grey and warm beige natural Pashmina with delicate hand embroidery",
    editorialDescription:
      "Woven from two naturally occurring Pashmina tones — soft grey and warm beige, each drawn from the natural fibre, this shawl carries an understated elegance. Delicate hand embroidery traces the surface, adding a vintage, heirloom character while preserving the softness and lightness that evoke the feel of a Toosh shawl. Our master weaver brings the two tones together through the traditional Chus-Mish technique, forming an intricate diamond structure.",
    priceInr: 90000,
    dimensions: { raw: '50" × 110"', width: 50, height: 110, unit: "in" },
    material: ["100% Natural soft grey and warm beige Pashmina"],
    colors: ["Soft Grey", "Warm Beige", "Subtle Ochre & Rust Accents"],
    weaveTechnique: "Chus-Mish (Diamond weave)",
    embroideryDetails:
      "Delicate hand embroidery tracing the surface for a vintage heirloom character.",
    artisanCredits: {
      verified: false,
      note: "Handwoven by Basohali master weavers; individual artisan attribution pending verification.",
    },
    careInstructions: DEFAULT_CARE,
    shippingSummary: DEFAULT_SHIPPING,
    mainImage: {
      src: "/images/collection/page-05/img-02.jpg",
      alt: "Natural Grey and Beige Heirloom shawl hanging full length showing banded natural tones",
      caption: "Full hanging view showing natural tonal banding",
      viewType: "hanging",
    },
    gallery: [
      {
        src: "/images/collection/page-05/img-01.jpg",
        alt: "Natural Grey and Beige Heirloom shawl draped over an armchair by sunlit windows",
        caption: "Full-length drape in daylight",
        viewType: "drape",
      },
      {
        src: "/images/collection/page-05/img-03.jpg",
        alt: "Macro detail of Chus-Mish diamond weave and subtle striped border with fringe",
        caption: "Macro weave texture and border finish",
        viewType: "detail",
      },
      {
        src: "/images/collection/page-05/img-04.jpg",
        alt: "Draped corner of the Natural Grey and Beige Heirloom showing fine hand-finished fringe",
        caption: "Fringe and soft drape study",
        viewType: "folded",
      },
    ],
    filters: {
      naturalShades: true,
      twoToneWeaves: true,
      embroideredPieces: true,
      chusMish: true,
    },
    isFeaturedSpotlight: false,
    editorialStatus: "draft",
    needsOwnerConfirmation: true,
    reviewNote: "Working title assigned from editorial brief; PDF page 5 has untitled prose.",
  },
  {
    productId: "dr-shawl-05",
    slug: "the-journey-ombre-embroidered",
    pdfPage: 6,
    category: "traditional-choices",
    availabilityStatus: "available",
    title: "The Journey — Ombré Embroidered Shawl",
    subtitle: "Three natural Pashmina shades & blended fourth tone with craft-journey motifs",
    editorialDescription:
      "Crafted from three natural Pashmina shades, with a fourth tone created by delicately blending two colours, this shawl reveals a soft, seamless ombré effect across its surface. The embroidery tells a story of the hands and lives behind Pashmina — from raw fibre to the finest shawl. Each scene celebrates the quiet, painstaking work of village women who prepare, card, spin, wash, weave, and finish the fibre by hand.",
    priceInr: 90000,
    dimensions: { raw: "1 m × 2 m", width: 1, height: 2, unit: "m" },
    material: ["100% Natural undyed Pashmina in three shades plus a blended fourth tone"],
    colors: ["Natural Ivory", "Natural Grey-Taupe", "Blended Ombré"],
    weaveTechnique: "Hand-woven seamless ombré check",
    embroideryDetails:
      "Narrative hand embroidery motifs celebrating village women carding, spinning, washing, weaving, and finishing Pashmina by hand.",
    artisanCredits: {
      verified: false,
      note: "Handwoven and embroidered by Basohali women artisans; individual credits pending verification.",
    },
    careInstructions: DEFAULT_CARE,
    shippingSummary: DEFAULT_SHIPPING,
    mainImage: {
      src: "/images/collection/page-06/img-01.jpg",
      alt: "The Journey ombré embroidered Pashmina shawl hanging diagonally showing narrative hand embroidery",
      caption: "Full hanging view revealing diagonal procession of craft motifs",
      viewType: "hanging",
    },
    gallery: [
      {
        src: "/images/collection/page-06/img-02.jpg",
        alt: "The Journey shawl draped over a carved chair in natural light",
        caption: "Daylight drape showing seamless ombré shading",
        viewType: "drape",
      },
      {
        src: "/images/collection/page-06/img-04.jpg",
        alt: "Close-up of hand-embroidered artisan motifs on checked natural Pashmina",
        caption: "Macro close-up of narrative embroidery motifs",
        viewType: "detail",
      },
      {
        src: "/images/collection/page-06/img-03.jpg",
        alt: "Folded view of The Journey shawl aligning the embroidered craft scenes",
        caption: "Folded presentation of embroidered border sequence",
        viewType: "folded",
      },
    ],
    filters: {
      naturalShades: true,
      twoToneWeaves: false,
      embroideredPieces: true,
      chusMish: false,
    },
    isFeaturedSpotlight: false,
    editorialStatus: "draft",
    needsOwnerConfirmation: true,
    reviewNote: "Working title assigned from editorial brief; PDF page 6 has untitled prose.",
  },
  {
    productId: "dr-shawl-06",
    slug: "natural-two-tone-chus-mish-52x110",
    pdfPage: 7,
    category: "traditional-choices",
    availabilityStatus: "available",
    title: 'Natural Two-Tone Chus-Mish (52" × 110")',
    subtitle: "Natural grey & beige Pashmina with dainty embroidery in Chus-Mish weave",
    editorialDescription:
      "Made with two natural colour yarns, grey and beige, derived from the goat. Adorned with dainty embroidery to enhance the beauty of the shawl and give it a vintage look, and it feels like wearing a Toosh shawl. Our master weaver used his skills and created a 'chus-mish' weave (Diamond weave) for this two-colour exquisite shawl.",
    priceInr: 80000,
    dimensions: { raw: '52" × 110"', width: 52, height: 110, unit: "in" },
    material: ["100% Natural grey and beige Pashmina"],
    colors: ["Natural Grey", "Natural Beige"],
    weaveTechnique: "Chus-Mish (Diamond weave)",
    embroideryDetails: "Dainty hand embroidery giving a vintage Toosh-like handfeel.",
    artisanCredits: {
      verified: false,
      note: "Handwoven by Basohali master weavers; individual artisan attribution pending verification.",
    },
    careInstructions: DEFAULT_CARE,
    shippingSummary: DEFAULT_SHIPPING,
    mainImage: {
      src: "/images/collection/page-07/img-01.jpg",
      alt: "Natural grey and beige two-tone Chus-Mish shawl (52 by 110 inches) hanging full length",
      caption: "Full hanging view — natural ivory-beige body with grey border",
      viewType: "hanging",
    },
    gallery: [
      {
        src: "/images/collection/page-07/img-02.jpg",
        alt: "Natural Two-Tone Chus-Mish 52x110 shawl draped across a sofa in natural light",
        caption: "Sunlit interior drape",
        viewType: "drape",
      },
      {
        src: "/images/collection/page-07/img-04.jpg",
        alt: "Close-up of dainty embroidery line and Chus-Mish diamond weave texture",
        caption: "Detail of dainty stitch line and weave texture",
        viewType: "detail",
      },
      {
        src: "/images/collection/page-07/img-03.jpg",
        alt: "Folded view showing grey border weave and hand-finished fringe",
        caption: "Folded border and fringe detail",
        viewType: "folded",
      },
    ],
    filters: {
      naturalShades: true,
      twoToneWeaves: true,
      embroideredPieces: true,
      chusMish: true,
    },
    isFeaturedSpotlight: false,
    editorialStatus: "draft",
    needsOwnerConfirmation: true,
    reviewNote:
      'PDF pages 7 and 8 share identical descriptive copy and INR 80,000 pricing with different dimensions (52" × 110" vs 48" × 90") and different photographs. Preserved separately pending owner confirmation.',
  },
  {
    productId: "dr-shawl-07",
    slug: "natural-two-tone-chus-mish-48x90",
    pdfPage: 8,
    category: "traditional-choices",
    availabilityStatus: "available",
    title: 'Natural Two-Tone Chus-Mish (48" × 90")',
    subtitle: "Two-colour Chus-Mish shawl with dainty embroidery (PDF p.8)",
    editorialDescription:
      "Made with two natural colour yarns, grey and beige, derived from the goat. Adorned with dainty embroidery to enhance the beauty of the shawl and give it a vintage look, and it feels like wearing a Toosh shawl. Our master weaver used his skills and created a 'chus-mish' weave (Diamond weave) for this two-colour exquisite shawl.",
    priceInr: 80000,
    dimensions: { raw: '48" × 90"', width: 48, height: 90, unit: "in" },
    material: ["100% Natural Pashmina"],
    colors: ["Natural Grey", "Natural Beige (PDF copy; warm ochre & rust border in photos)"],
    weaveTechnique: "Chus-Mish (Diamond weave)",
    embroideryDetails: "Dainty hand embroidery giving a vintage Toosh-like handfeel.",
    artisanCredits: {
      verified: false,
      note: "Handwoven by Basohali master weavers; individual artisan attribution pending verification.",
    },
    careInstructions: DEFAULT_CARE,
    shippingSummary: DEFAULT_SHIPPING,
    mainImage: {
      src: "/images/collection/page-08/img-02.jpg",
      alt: "Two-tone Chus-Mish Pashmina shawl (48 by 90 inches) with warm ochre and rust border hanging full length",
      caption: "Full hanging view (PDF p.8)",
      viewType: "hanging",
    },
    gallery: [
      {
        src: "/images/collection/page-08/img-01.jpg",
        alt: "48 by 90 inch Chus-Mish shawl draped across a sofa in daylight",
        caption: "Full-length sofa drape",
        viewType: "drape",
      },
      {
        src: "/images/collection/page-08/img-03.jpg",
        alt: "Close-up of warm ochre body and rust-bordered fringe on the 48 by 90 inch shawl",
        caption: "Detail of border weave, tonal stripes, and fringe",
        viewType: "detail",
      },
      {
        src: "/images/collection/page-08/img-04.jpg",
        alt: "Folded view of the 48 by 90 inch Chus-Mish shawl",
        caption: "Folded corner and border detail",
        viewType: "folded",
      },
    ],
    filters: {
      naturalShades: true,
      twoToneWeaves: true,
      embroideredPieces: true,
      chusMish: true,
    },
    isFeaturedSpotlight: false,
    editorialStatus: "draft",
    needsOwnerConfirmation: true,
    reviewNote:
      'PDF page 8 repeats page 7\'s grey/beige copy at 48" × 90" while photographs show warm ochre and rust-toned border stripes. Confirm distinct SKU title and colour notes before publishing.',
  },
  {
    productId: "dr-shawl-08",
    slug: "madder-natural-beige-chus-mish",
    pdfPage: 9,
    category: "traditional-choices",
    availabilityStatus: "available",
    title: "Madder & Natural Beige Chus-Mish",
    subtitle: 'Two-colour Chus-Mish wrap (PDF p.9 · listed size 150" × 90")',
    editorialDescription:
      "Made with natural beige colour derived from the goat. The carrot colour yarn made with hand dye using herb 'Madder'. Our master weaver used his skills and created 'chus-mish' weave (Diamond weave) for this two colour exquisite shawl.",
    priceInr: 70000,
    dimensions: { raw: '150" × 90"', width: 150, height: 90, unit: "in" },
    material: ["100% Natural beige Pashmina", "Madder hand-dyed yarn (per PDF)"],
    colors: ["Natural Beige", "Madder Carrot (PDF copy; dark taupe stripes in photos)"],
    weaveTechnique: "Chus-Mish (Diamond weave)",
    artisanCredits: {
      verified: false,
      note: "Handwoven by Basohali master weavers; individual artisan attribution pending verification.",
    },
    careInstructions: DEFAULT_CARE,
    shippingSummary: DEFAULT_SHIPPING,
    mainImage: {
      src: "/images/collection/page-09/img-02.jpg",
      alt: "Natural beige Chus-Mish Pashmina wrap with striped border hanging full length",
      caption: "Full hanging view (PDF p.9)",
      viewType: "hanging",
    },
    gallery: [
      {
        src: "/images/collection/page-09/img-01.jpg",
        alt: "Oversized Pashmina wrap styled over a dark coat in studio portrait",
        caption: "Styled wrap proportion study",
        viewType: "styled",
      },
      {
        src: "/images/collection/page-09/img-03.jpg",
        alt: "Close-up of natural beige Chus-Mish weave, striped selvedge, and hand-finished fringe",
        caption: "Macro weave and fringe study",
        viewType: "detail",
      },
      {
        src: "/images/collection/page-09/img-04.jpg",
        alt: "Folded view of the PDF page 9 Chus-Mish shawl",
        caption: "Folded view showing border stripes",
        viewType: "folded",
      },
    ],
    filters: {
      naturalShades: true,
      twoToneWeaves: true,
      embroideredPieces: false,
      chusMish: true,
    },
    isFeaturedSpotlight: false,
    editorialStatus: "draft",
    needsOwnerConfirmation: true,
    reviewNote:
      'Flagged for owner verification: PDF page 9 lists an unusual 150" × 90" size and mentions Madder carrot yarn, whereas photographs show dark taupe/brown border stripes. Preserved verbatim without alteration.',
  },
];

export const CATALOGUE_SHAWLS: CatalogueShawl[] = [
  ...TRADITIONAL_CATALOGUE_SHAWLS,
  ...MASTERWORKS_SHAWLS,
  ...COLLECTORS_SHAWLS,
];

export function filterCatalogueShawls(
  shawls: CatalogueShawl[],
  filter: CatalogueFilterKey,
): CatalogueShawl[] {
  switch (filter) {
    case "natural-shades":
      return shawls.filter((s) => s.filters.naturalShades);
    case "two-tone-weaves":
      return shawls.filter((s) => s.filters.twoToneWeaves);
    case "embroidered-pieces":
      return shawls.filter((s) => s.filters.embroideredPieces);
    case "chus-mish":
      return shawls.filter((s) => s.filters.chusMish);
    case "all":
    default:
      return shawls;
  }
}

export function findCatalogueShawlBySlug(slug: string): CatalogueShawl | undefined {
  return CATALOGUE_SHAWLS.find((s) => s.slug === slug);
}
