/** GROQ queries. Image projections keep `asset` (for the URL builder) plus alt/caption/credit. */
const IMAGE = `{ asset, alt, caption, credit }`;
const MEDIA = `{ mediaType, externalUrl, caption, credit, transcript, "fileUrl": file.asset->url }`;

export const CHAPTERS_QUERY = `*[_type == "journeyChapter" && defined(stepNumber) && ($preview == true || (publicationStatus == "published" && artisanReviewStatus == "verified"))] | order(stepNumber asc)[0...8]{
  _id, title, "slug": slug.current, stepNumber, phase, shortLabel, eyebrow, intro,
  body[]{ ..., _type == "accessibleImage" => { "url": asset->url } },
  heroImage${IMAGE},
  secondaryImage${IMAGE},
  documentaryVideo${MEDIA},
  audio${MEDIA},
  toolsAndMaterials, locationLabel, artisanReviewStatus, publicationStatus,
  "artisans": artisans[]->[_type == "artisanProfile" && consentStatus == "granted" && ($preview == true || publicationStatus == "published")]{
    _id, displayName, role, location, biography, personalStory, portrait${IMAGE},
    "quote": select(quoteConsent == true => quote),
    quoteConsent, consentStatus, publicationStatus, credit
  }
}`;

export const SETTINGS_QUERY = `*[_type == "siteSettings" && _id in ["siteSettings", "drafts.siteSettings"]] | order(_updatedAt desc)[0]{
  brandName, tagline,
  journeyCanvasBackground${IMAGE},
  hero{ eyebrow, title, titleEmphasis, intro, ctaLabel, image${IMAGE} },
  storySection{ eyebrow, heading, body, slides[]{ label, caption, image${IMAGE} } },
  originSection{ eyebrow, heading, paragraphOne, paragraphTwo },
  navigation[]{ label, href },
  preservationCta, footer, contact, socialLinks[]{ platform, url },
  seo{ title, description, defaultShareImage${IMAGE} }
}`;

export const FEATURED_SHAWL_QUERY = `*[_type == "shawl" && ($preview == true || publicationStatus == "published") && defined(slug.current)] | order(_createdAt asc)[0]{
  title, description, mainImage${IMAGE}, gallery[]${IMAGE}, materials, dimensions, provenance, provenanceVerified
}`;

export const ARTISANS_QUERY = `*[_type == "artisanProfile" && consentStatus == "granted" && ($preview == true || publicationStatus == "published")] | order(_createdAt asc){
  _id, displayName, role, location, biography, personalStory, portrait${IMAGE},
  "quote": select(quoteConsent == true => quote),
  quoteConsent, consentStatus, publicationStatus, credit
}`;

export const COLLECTION_PAGE_QUERY = `*[_type == "collection" && ($preview == true || publicationStatus == "published")] | order(_createdAt asc)[0]{
  _id,
  title,
  subtitle,
  editorialIntro,
  seasonOrEdition,
  heroImage${IMAGE}
}`;

export const COLLECTION_SHAWLS_QUERY = `*[_type == "shawl" && ($preview == true || publicationStatus == "published") && defined(slug.current)] | order(featured desc, _createdAt asc){
  _id,
  productId,
  category,
  title,
  subtitle,
  "slug": slug.current,
  description,
  priceInr,
  dimensions,
  dimensionsStructured,
  materials,
  colors,
  weaveTechnique,
  embroideryDetails,
  designerCredit,
  careInstructions,
  shippingInfo,
  featured,
  editorialAvailability,
  needsOwnerConfirmation,
  publicationStatus,
  editorialNotes,
  filterTags,
  mainImage${IMAGE},
  gallery[]${IMAGE},
  "artisans": artisans[]->[_type == "artisanProfile" && consentStatus == "granted" && ($preview == true || publicationStatus == "published")]{
    _id, displayName, role, location
  }
}`;

export const SHAWL_BY_SLUG_QUERY = `*[_type == "shawl" && slug.current == $slug && ($preview == true || publicationStatus == "published")][0]{
  _id,
  productId,
  category,
  title,
  subtitle,
  "slug": slug.current,
  description,
  priceInr,
  dimensions,
  dimensionsStructured,
  materials,
  colors,
  weaveTechnique,
  embroideryDetails,
  designerCredit,
  careInstructions,
  shippingInfo,
  featured,
  editorialAvailability,
  needsOwnerConfirmation,
  publicationStatus,
  editorialNotes,
  filterTags,
  mainImage${IMAGE},
  gallery[]${IMAGE},
  "artisans": artisans[]->[_type == "artisanProfile" && consentStatus == "granted" && ($preview == true || publicationStatus == "published")]{
    _id, displayName, role, location
  }
}`;

export const HOMEPAGE_COLLECTION_SHAWLS_QUERY = `*[_type == "shawl" && ($preview == true || publicationStatus == "published") && defined(slug.current)] | order(featured desc, _createdAt asc){
  _id,
  productId,
  category,
  title,
  subtitle,
  "slug": slug.current,
  description,
  priceInr,
  dimensions,
  weaveTechnique,
  colors,
  editorialAvailability,
  featured,
  publicationStatus,
  mainImage${IMAGE}
}`;

export const HOMEPAGE_QUERY = `{
  "chapters": ${CHAPTERS_QUERY},
  "settings": ${SETTINGS_QUERY},
  "shawl": ${FEATURED_SHAWL_QUERY},
  "collectionShawls": ${HOMEPAGE_COLLECTION_SHAWLS_QUERY},
  "artisans": ${ARTISANS_QUERY}
}`;
