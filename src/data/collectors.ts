import type { CatalogueShawl } from "./catalogue";

const COLLECTORS_CARE =
  "Air gently in shade after wear and store folded in breathable unbleached muslin away from direct light and moisture. Hand-wash gently with mild shampoo or soap-nut (reetha) water, lay flat to dry wrinkle-free, and press lightly at normal temperature while slightly damp. Store alongside muslin or cotton pouches of dried lavender, rosemary, thyme, cloves, or thoroughly dried citrus peel to deter moths and inspect periodically.";

const DEFAULT_SHIPPING =
  "Museum-grade archival wrapping and insured priority courier dispatch from Jammu & Kashmir. Domestic India and international delivery zones are configurable prior to checkout; international shipments may incur local customs duties upon import.";

/**
 * 7 Collector's Pieces extracted verbatim from:
 * "Collectors Pieces PASHMINA SHAWL & STOLE.pdf" (7 pages, all listed at 1 m × 2 m).
 * Prices in INR are not listed in the PDF and remain unset (`needsOwnerConfirmation: true`)
 * until confirmed and published by the owner in Sanity Studio.
 */
export const COLLECTORS_SHAWLS: CatalogueShawl[] = [
  {
    productId: "dr-cp-01",
    slug: "cp-the-journey-of-pashmina",
    pdfPage: 1,
    category: "collectors-pieces",
    availabilityStatus: "available",
    title: "The Journey of Pashmina: Hands That Honor the Craft",
    subtitle:
      "Three natural shades & blended ombré field with craft-journey embroidery · 1 m × 2 m",
    editorialDescription:
      "Crafted from three natural Pashmina shades, with a fourth tone created by delicately blending two colours, this shawl reveals a soft, seamless ombré effect across its surface. The embroidery tells a story of the hands and lives behind Pashmina—from raw fibre to the finest shawl. Each scene celebrates the quiet, painstaking work of village women who prepare, card, spin, wash, weave, and finish the fibre by hand.",
    dimensions: { raw: "1 m × 2 m", width: 1, height: 2, unit: "m" },
    material: ["100% Natural undyed Pashmina in three shades plus a blended fourth tone"],
    colors: ["Natural Ivory", "Sandstone Beige", "Taupe-Grey Ombré"],
    weaveTechnique: "Hand-woven seamless four-tone ombré Pashmina",
    embroideryDetails:
      "Narrative hand embroidery scenes depicting the Ladakh Changthang goats and the village women artisans who card, spin, wash, and weave each shawl by hand.",
    artisanCredits: {
      verified: false,
      note: "Collector's edition celebrating Basohali and Ladakh village craftswomen; individual attribution pending confirmation.",
    },
    careInstructions: COLLECTORS_CARE,
    shippingSummary: DEFAULT_SHIPPING,
    mainImage: {
      src: "/images/collectors/page-01/img-02.jpg",
      alt: "The Journey of Pashmina ombré shawl hanging full length showing embroidered artisans and Ladakh mountain motif",
      caption: "Full hanging view revealing ombré bands & craft-journey scenes",
      viewType: "hanging",
    },
    gallery: [
      {
        src: "/images/collectors/page-01/img-01.jpg",
        alt: "Close-up embroidery of Ladakh mountain ridges, Pashmina goats, and stone village dwellings",
        caption: "Ladakh origin & Changthang goat embroidery close-up",
        viewType: "detail",
      },
      {
        src: "/images/collectors/page-01/img-03.jpg",
        alt: "Close-up of village women artisans hand-embroidered while carding, spinning, and preparing yarn",
        caption: "Macro detail of village women spinning & preparing fleece",
        viewType: "drape",
      },
      {
        src: "/images/collectors/page-01/img-04.jpg",
        alt: "Detail of traditional handloom weaver motif above hand-knotted Pashmina fringe",
        caption: "Traditional Khaddi loom motif & hand-finished fringe",
        viewType: "folded",
      },
    ],
    filters: {
      naturalShades: true,
      twoToneWeaves: true,
      embroideredPieces: true,
      chusMish: false,
    },
    isFeaturedSpotlight: false,
    editorialStatus: "draft",
    needsOwnerConfirmation: true,
    reviewNote:
      "Collector's Pieces PDF p.1 (1 m × 2 m). Add verified INR price and confirm relationship to Traditional Choices dr-shawl-05.",
  },
  {
    productId: "dr-cp-02",
    slug: "cp-pahari-miniature-chamba-rumal",
    pdfPage: 2,
    category: "collectors-pieces",
    availabilityStatus: "available",
    title: "Pahari Miniature in Needle & Thread — Chamba Rumal Collaboration",
    subtitle:
      "Collaboration with Padma Shri Shreemati Lalita Vakil · Double-sided silk embroidery · 1 m × 2 m",
    editorialDescription:
      "A collaboration with Padma Shri Shreemati Lalita Vakil, this shawl brings the narrative grace of Chamba Rumal and the lyrical beauty of Pahari miniature art onto fine natural ivory Pashmina. Delicate silk-thread embroidery unfolds as a quiet waterside landscape—lotus, waterbirds, ripples, and distant flight—echoing Chamba Rumal's double-sided precision so the design retains its beauty on both sides.",
    dimensions: { raw: "1 m × 2 m", width: 1, height: 2, unit: "m" },
    material: ["Fine natural ivory Pashmina", "Delicate hand-embroidered silk thread"],
    colors: ["Natural Ivory", "Lotus Crimson", "Olive Leaf", "Warm Ochre"],
    weaveTechnique: "Fine Natural Ivory Handwoven Pashmina",
    embroideryDetails:
      "Double-sided Chamba Rumal silk-thread embroidery inspired by Pahari miniature painting—lotus blooms, waterbirds, pond ripples, and birds in flight.",
    artisanCredits: {
      artisan: "Padma Shri Shreemati Lalita Vakil",
      verified: true,
      note: "A collaboration with Padma Shri Shreemati Lalita Vakil uniting Chamba Rumal double-sided silk embroidery with Basohali Pashmina.",
    },
    careInstructions: COLLECTORS_CARE,
    shippingSummary: DEFAULT_SHIPPING,
    mainImage: {
      src: "/images/collectors/page-02/img-01.jpg",
      alt: "Natural ivory Pashmina shawl with Chamba Rumal waterside lotus and waterbird border hanging full length",
      caption: "Full hanging view showing waterside lotus border & flight motifs",
      viewType: "hanging",
    },
    gallery: [
      {
        src: "/images/collectors/page-02/img-02.jpg",
        alt: "Close-up pleats revealing silk-thread crimson lotus blooms, reeds, and waterbirds along ivory Pashmina",
        caption: "Macro detail of silk-thread lotus & waterbird needlework",
        viewType: "detail",
      },
      {
        src: "/images/collectors/page-02/img-03.jpg",
        alt: "Soft natural-light drape highlighting ripples and flying birds in double-sided Chamba Rumal embroidery",
        caption: "Soft daylight drape showing miniature composition",
        viewType: "drape",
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
    reviewNote:
      "Collector's Pieces PDF p.2 (1 m × 2 m) supplies 3 plates; working title derived from opening line. Confirm final title and INR price.",
  },
  {
    productId: "dr-cp-03",
    slug: "cp-a-story-along-the-border",
    pdfPage: 3,
    category: "collectors-pieces",
    availabilityStatus: "available",
    title: "A Story Along the Border",
    subtitle:
      "Mexican & Spanish folklore narrative border on subtle ivory & beige Pashmina · 1 m × 2 m",
    editorialDescription:
      "Inspired by the colours, rhythms, and everyday life of Mexican and Spanish rural folklore, this Pashmina cashmere shawl turns a simple border into a moving folk narrative. Woven in subtle ivory and beige, its expansive field frames a delicate procession of hand-embroidered figures, bicycles, and vintage cars dressed in earthy greens, ochres, rusts, and browns, finished with raw hand-fringed edges.",
    dimensions: { raw: "1 m × 2 m", width: 1, height: 2, unit: "m" },
    material: ["Subtle ivory & beige Pashmina cashmere"],
    colors: ["Subtle Ivory", "Warm Beige", "Earthy Green", "Ochre & Rust"],
    weaveTechnique: "Handwoven Natural Ivory & Beige Pashmina",
    embroideryDetails:
      "Delicate folk narrative border embroidered with gathered village figures, bicycles, and cars in earthy greens, ochres, rusts, and browns.",
    artisanCredits: {
      verified: false,
      note: "Collector's archive edition; individual artisan attribution pending confirmation.",
    },
    careInstructions: COLLECTORS_CARE,
    shippingSummary: DEFAULT_SHIPPING,
    mainImage: {
      src: "/images/collectors/page-03/img-03.jpg",
      alt: "Model draped in subtle ivory and beige Pashmina shawl showing embroidered folklore procession along the border",
      caption: "Styled portrait displaying border procession fall",
      viewType: "styled",
    },
    gallery: [
      {
        src: "/images/collectors/page-03/img-02.jpg",
        alt: "Vertical drape revealing hand-embroidered villagers, bicycles, and warm tonal border stripe",
        caption: "Drape study of embroidered figures & bicycles along the border",
        viewType: "drape",
      },
      {
        src: "/images/collectors/page-03/img-04.jpg",
        alt: "Close-up pleats of embroidered folk figures and vintage car motif on ivory-beige Pashmina",
        caption: "Macro embroidery detail of folk figures & vintage car",
        viewType: "detail",
      },
      {
        src: "/images/collectors/page-03/img-01.jpg",
        alt: "Folded A Story Along the Border shawl showing line of embroidered villagers on dark tray",
        caption: "Folded border study",
        viewType: "folded",
      },
    ],
    filters: {
      naturalShades: true,
      twoToneWeaves: true,
      embroideredPieces: true,
      chusMish: false,
    },
    isFeaturedSpotlight: false,
    editorialStatus: "draft",
    needsOwnerConfirmation: true,
    reviewNote: "Collector's Pieces PDF p.3 (1 m × 2 m). Add verified INR price before publishing.",
  },
  {
    productId: "dr-cp-04",
    slug: "cp-the-barati",
    pdfPage: 4,
    category: "collectors-pieces",
    availabilityStatus: "available",
    title: "The Barati — A Woven Embroidered Art Piece",
    subtitle:
      "Designed by Rajni Sharma · Handcrafted by Jyoti Devi · Double-sided embroidery · 1 m × 2 m",
    editorialDescription:
      "Created in natural white Pashmina with a delicate beige border, this exceptional work carries the warmth of a Punjabi wedding—the laughter, the music, the gathering of loved ones, and the anticipation of a new beginning. Brought to life stitch by stitch by Jyoti Devi over nearly three months of dedicated handwork and designed by Rajni Sharma, its rare double-sided embroidery allows the celebratory Barati procession to be experienced with equal beauty on both sides.",
    dimensions: { raw: "1 m × 2 m", width: 1, height: 2, unit: "m" },
    material: ["Natural white Pashmina", "Delicate beige border yarn"],
    colors: ["Natural White", "Delicate Beige", "Warm Crimson & Gold Threads"],
    weaveTechnique: "Hand-woven Pashmina with delicate beige border",
    embroideryDetails:
      "Rare double-sided Punjabi Barati wedding procession embroidery; nearly three months of dedicated stitch-by-stitch needlework.",
    artisanCredits: {
      designer: "Rajni Sharma",
      artisan: "Jyoti Devi",
      duration: "Nearly three months of dedicated handwork",
      verified: true,
    },
    careInstructions: COLLECTORS_CARE,
    shippingSummary: DEFAULT_SHIPPING,
    mainImage: {
      src: "/images/collectors/page-04/img-01.jpg",
      alt: "The Barati woven embroidered Pashmina art piece hanging full length showing the double-sided procession border",
      caption: "Full hanging view revealing both sides of the double-sided Barati procession",
      viewType: "hanging",
    },
    gallery: [
      {
        src: "/images/collectors/page-04/img-02.jpg",
        alt: "Soft drape close-up of The Barati embroidered horses, celebratory figures, and ribbon arches",
        caption: "Drape study showing embroidered horses & border fringe",
        viewType: "drape",
      },
      {
        src: "/images/collectors/page-04/img-03.jpg",
        alt: "Macro close-up of finely stitched Punjabi Barati wedding figures across diagonal pleats",
        caption: "Macro embroidery close-up of the Barati procession figures",
        viewType: "detail",
      },
      {
        src: "/images/collectors/page-04/img-04.jpg",
        alt: "Cleanly folded view of The Barati shawl displaying the horizontal procession frieze",
        caption: "Folded composition showing procession frieze",
        viewType: "folded",
      },
    ],
    filters: {
      naturalShades: true,
      twoToneWeaves: false,
      embroideredPieces: true,
      chusMish: false,
    },
    isFeaturedSpotlight: true,
    editorialStatus: "draft",
    needsOwnerConfirmation: true,
    reviewNote:
      'Collector\'s Pieces PDF p.4 (1 m × 2 m) provides full procession close-ups of The Barati. Confirm INR price and whether to consolidate or keep distinct from Traditional Choices dr-shawl-03 (48" × 95").',
  },
  {
    productId: "dr-cp-05",
    slug: "cp-worn-by-her-light",
    pdfPage: 5,
    category: "collectors-pieces",
    availabilityStatus: "available",
    title: "Worn by Her Light, Reimagined for the Spirit Destined to Carry It.",
    subtitle:
      "Vintage Banarasi gold-woven saree border & hand-appliquéd silk birds on ivory Pashmina · 1 m × 2 m",
    editorialDescription:
      "A rare saree border from a bygone era, brought back to life on fine Pashmina. Long before this shawl met the loom, its gold-woven silk border belonged to a grandmother's cherished vintage Banarasi saree. Cut from the original silk and painstakingly hand-appliquéd onto a featherlight natural ivory Pashmina canvas, avian motifs fly across the field in an unbroken lineage of resilience and quiet dignity.",
    dimensions: { raw: "1 m × 2 m", width: 1, height: 2, unit: "m" },
    material: [
      "Pure featherlight natural ivory Pashmina",
      "Archival gold-woven Banarasi silk saree border & hand-appliquéd silk motifs",
    ],
    colors: ["Natural Ivory", "Antique Deep Charcoal-Gold Silk"],
    weaveTechnique: "Handloom Ivory Pashmina with Heirloom Banarasi Silk Hand Appliqué",
    embroideryDetails:
      "Hand-cut archival Banarasi silk avian motifs and gold-woven saree border stitched by hand onto fine natural ivory Pashmina.",
    artisanCredits: {
      verified: false,
      note: "Collector's heirloom archive piece combining vintage grandmother's Banarasi silk border with Basohali Pashmina.",
    },
    careInstructions: COLLECTORS_CARE,
    shippingSummary: DEFAULT_SHIPPING,
    mainImage: {
      src: "/images/collectors/page-05/img-03.jpg",
      alt: "Worn by Her Light natural ivory Pashmina shawl with vintage Banarasi silk border and bird appliqué hanging full length",
      caption: "Full hanging view showing framed Banarasi silk border & avian motifs",
      viewType: "hanging",
    },
    gallery: [
      {
        src: "/images/collectors/page-05/img-01.jpg",
        alt: "Daylight drape revealing rich gold-woven Banarasi floral saree border & silk bird appliqués",
        caption: "Natural-light drape showing antique brocade texture & silk appliqué",
        viewType: "drape",
      },
      {
        src: "/images/collectors/page-05/img-02.jpg",
        alt: "Close-up of hand-stitched silk bird silhouettes and woven border corner on ivory Pashmina",
        caption: "Macro detail of hand-appliquéd silk birds & saree border",
        viewType: "detail",
      },
      {
        src: "/images/collectors/page-05/img-04.jpg",
        alt: "Folded heirloom Banarasi-bordered Pashmina shawl on dark carved surface",
        caption: "Folded corner showcasing antique silk brocade border",
        viewType: "folded",
      },
    ],
    filters: {
      naturalShades: true,
      twoToneWeaves: true,
      embroideredPieces: true,
      chusMish: false,
    },
    isFeaturedSpotlight: false,
    editorialStatus: "draft",
    needsOwnerConfirmation: true,
    reviewNote: "Collector's Pieces PDF p.5 (1 m × 2 m). Add verified INR price before publishing.",
  },
  {
    productId: "dr-cp-06",
    slug: "cp-high-altitudes-unspoken-life",
    pdfPage: 6,
    category: "collectors-pieces",
    availabilityStatus: "available",
    title: "High Altitudes. Unspoken Life.",
    subtitle:
      "Changthang & Ladakh pastoral tapestry embroidered on natural ivory-beige Pashmina · 1 m × 2 m",
    editorialDescription:
      "A study in Himalayan pastoralism, vast landscapes, and narrative hand embroidery. Woven in soft natural ivory-beige Pashmina, this shawl honours the Bakarwal and Changpa herders of Capra hircus goats across the high Changthang plateau and Ladakhi highlands. Rendered through thousands of fine silk and thread fill-stitches, layered ochre, slate-grey, and brown ridges trace a shepherd with his walking staff and dog, herders with flocks of goats, yaks, and sheep, and a mountain woman carrying firewood.",
    dimensions: { raw: "1 m × 2 m", width: 1, height: 2, unit: "m" },
    material: ["Soft natural ivory-beige Pashmina", "Fine silk and needlework threads"],
    colors: ["Natural Ivory-Beige", "Earthy Ochre", "Slate Grey", "Muted Brown"],
    weaveTechnique: "Handwoven Natural Ivory-Beige Pashmina",
    embroideryDetails:
      "Thousands of fine silk fill-stitches depicting Changthang ridges, shepherds with dogs, nomadic flocks of goats/yaks/sheep, and highland firewood gatherers.",
    artisanCredits: {
      verified: false,
      note: "Collector's wearable landscape edition; individual master artisan credit pending confirmation.",
    },
    careInstructions: COLLECTORS_CARE,
    shippingSummary: DEFAULT_SHIPPING,
    mainImage: {
      src: "/images/collectors/page-06/img-03.jpg",
      alt: "High Altitudes Unspoken Life embroidered Changthang landscape Pashmina shawl hanging full length",
      caption: "Full hanging view showing mountain ridges & pastoral vignettes",
      viewType: "hanging",
    },
    gallery: [
      {
        src: "/images/collectors/page-06/img-02.jpg",
        alt: "Model draped in High Altitudes Unspoken Life Pashmina shawl against deep plum studio backdrop",
        caption: "Styled studio drape showcasing expansive wearable landscape",
        viewType: "styled",
      },
      {
        src: "/images/collectors/page-06/img-04.jpg",
        alt: "Layered close-up showing both highland firewood carrier and mountain flock embroidery scenes",
        caption: "Dual vignette close-up in natural daylight",
        viewType: "drape",
      },
      {
        src: "/images/collectors/page-06/img-01.jpg",
        alt: "Macro detail of wool-robed shepherd with walking staff and trusty dog stitched on Pashmina",
        caption: "Macro embroidery study — shepherd with walking staff & dog",
        viewType: "detail",
      },
      {
        src: "/images/collectors/page-06/img-05.jpg",
        alt: "Close-up of Changthang mountain ridges, herding flocks, and solitary highland figures",
        caption: "Macro embroidery study — Changthang flock & mountain passes",
        viewType: "detail",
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
    reviewNote:
      "Collector's Pieces PDF p.6 (1 m × 2 m) supplies 5 plates. Add verified INR price before publishing.",
  },
  {
    productId: "dr-cp-07",
    slug: "cp-nostalgic-old-world-elegance",
    pdfPage: 7,
    category: "collectors-pieces",
    availabilityStatus: "available",
    title: "Nostalgic Old-World Elegance",
    subtitle:
      "Designed by Rajni Sharma · Vintage jungle-border saree heirloom & embroidered deer on Pashmina · 1 m × 2 m",
    editorialDescription:
      "A rare heirloom saree border from Grandmom's trunk, delicately set against fine pinstripe Pashmina woven from two shades of natural yarn. Inspired by royal courts and courtly heritage, designer Rajni Sharma brings together a hand-woven vintage jungle saree border—featuring royal hunting scenes and a princess on a swing—with painstakingly hand-embroidered deer motifs stitched along the field.",
    dimensions: { raw: "1 m × 2 m", width: 1, height: 2, unit: "m" },
    material: [
      "Two-tone natural pinstripe Pashmina",
      "Hand-woven vintage heirloom silk saree border & hand embroidery",
    ],
    colors: ["Natural Pinstripe Taupe-Grey", "Vintage Madder Rose", "Ochre Gold & Forest Green"],
    weaveTechnique: "Fine Two-Shade Natural Pinstripe Pashmina with Vintage Saree Border",
    embroideryDetails:
      "Hand-embroidered deer motifs paired with an archival hand-woven saree border depicting jungle foliage, hunting scenes, and a princess on a swing.",
    artisanCredits: {
      designer: "Rajni Sharma",
      verified: true,
      note: "Designed by Rajni Sharma uniting an heirloom family saree border with hand-embroidered two-tone natural pinstripe Pashmina.",
    },
    careInstructions: COLLECTORS_CARE,
    shippingSummary: DEFAULT_SHIPPING,
    mainImage: {
      src: "/images/collectors/page-07/img-03.jpg",
      alt: "Nostalgic Old-World Elegance Pashmina stole with vintage jungle saree border and embroidered deer hanging full length",
      caption: "Full hanging view showing vintage saree border & delicate deer motifs",
      viewType: "hanging",
    },
    gallery: [
      {
        src: "/images/collectors/page-07/img-04.jpg",
        alt: "Daylight drape close-up revealing pair of golden-ochre deer embroidered beside rose-tinted selvedge",
        caption: "Drape detail of hand-embroidered deer & selvedge line",
        viewType: "drape",
      },
      {
        src: "/images/collectors/page-07/img-01.jpg",
        alt: "Macro detail of fine two-tone pinstripe weave, vintage woven jungle border, and leaping deer motif",
        caption: "Macro weave, heirloom brocade border & embroidered deer study",
        viewType: "detail",
      },
      {
        src: "/images/collectors/page-07/img-02.jpg",
        alt: "Folded Nostalgic Old-World Elegance stole displaying vintage saree border on dark tray",
        caption: "Folded presentation showing fringed hem & woven border",
        viewType: "folded",
      },
    ],
    filters: {
      naturalShades: true,
      twoToneWeaves: true,
      embroideredPieces: true,
      chusMish: false,
    },
    isFeaturedSpotlight: false,
    editorialStatus: "draft",
    needsOwnerConfirmation: true,
    reviewNote: "Collector's Pieces PDF p.7 (1 m × 2 m). Add verified INR price before publishing.",
  },
];
