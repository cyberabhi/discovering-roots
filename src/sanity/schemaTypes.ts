import { defineArrayMember, defineField, defineType } from "sanity";
import {
  validateArtisanConsent,
  validateJourneyStepNumber,
  validateMediaPublication,
  isRecord,
} from "./journey";
import { validateVisualPageData } from "./puck/data";

const imageFields = [
  defineField({
    name: "alt",
    title: "Alternative text",
    type: "string",
    description: "Describe the image for visitors using screen readers.",
    validation: (Rule) => Rule.required().max(180),
  }),
  defineField({ name: "caption", title: "Caption", type: "string" }),
  defineField({
    name: "credit",
    title: "Image credit",
    type: "string",
    description: "Name the photographer, archive, or agreed source credit.",
    validation: (Rule) => Rule.required(),
  }),
] as const;

const documentaryImage = defineType({
  name: "documentaryImage",
  title: "Documentary image",
  type: "image",
  options: { hotspot: true },
  fields: [...imageFields],
});

const mediaEmbed = defineType({
  name: "mediaEmbed",
  title: "Documentary media",
  type: "object",
  fields: [
    defineField({
      name: "mediaType",
      title: "Media type",
      type: "string",
      options: {
        list: [
          { title: "Video", value: "video" },
          { title: "Audio", value: "audio" },
        ],
      },
    }),
    defineField({
      name: "file",
      title: "Upload a file",
      type: "file",
      options: { accept: "video/mp4,video/webm,audio/mpeg,audio/mp4,audio/wav,audio/ogg" },
      description: "Upload a replacement file here, or provide an external link below.",
    }),
    defineField({
      name: "externalUrl",
      title: "External media URL",
      type: "url",
      description: "Use a public HTTPS link when the media is hosted elsewhere.",
      validation: (Rule) => Rule.uri({ scheme: ["https"] }),
    }),
    defineField({ name: "caption", title: "Caption or player label", type: "string" }),
    defineField({
      name: "credit",
      title: "Media credit",
      type: "string",
      validation: (Rule) =>
        Rule.custom((value, context) => {
          const parent = context.parent;
          if (!isRecord(parent)) return true;
          return (parent["file"] || parent["externalUrl"]) && !value
            ? "Add a credit for this documentary media."
            : true;
        }),
    }),
    defineField({
      name: "transcript",
      title: "Transcript or accessibility notes",
      type: "text",
      rows: 4,
    }),
  ],
});

const portableText = defineType({
  name: "chapterBody",
  title: "Chapter story blocks",
  type: "array",
  of: [
    defineArrayMember({
      type: "block",
      styles: [
        { title: "Normal", value: "normal" },
        { title: "Heading", value: "h3" },
        { title: "Quote", value: "blockquote" },
      ],
      marks: {
        decorators: [
          { title: "Strong", value: "strong" },
          { title: "Emphasis", value: "em" },
        ],
        annotations: [
          {
            name: "externalLink",
            title: "External link",
            type: "object",
            fields: [
              defineField({
                name: "href",
                title: "URL",
                type: "url",
                validation: (Rule) => Rule.required().uri({ scheme: ["https"] }),
              }),
            ],
          },
        ],
      },
    }),
  ],
});

export const journeyChapterSchema = defineType({
  name: "journeyChapter",
  title: "Journey chapter",
  type: "document",
  groups: [
    { name: "story", title: "Story", default: true },
    { name: "media", title: "Images and recordings" },
    { name: "people", title: "Artisans" },
    { name: "review", title: "Review and notes" },
  ],
  fields: [
    defineField({
      name: "stepNumber",
      title: "Journey step",
      type: "number",
      group: "story",
      readOnly: true,
      validation: (Rule) =>
        Rule.required()
          .integer()
          .min(1)
          .max(8)
          .custom(async (value, context) => {
            const result = validateJourneyStepNumber(value);
            if (result !== true) return result;
            const id = context.document?._id?.replace(/^drafts\./, "");
            if (!id) return true;
            const isUnique = await context
              .getClient({ apiVersion: "2025-02-19" })
              .fetch<boolean>(
                'count(*[_type == "journeyChapter" && stepNumber == $number && _id != $id && _id != $draftId]) == 0',
                { number: value, id, draftId: `drafts.${id}` },
              );
            return isUnique || "This fixed journey step already has a chapter.";
          }),
      description: "Fixed sequence number. Use the Eight-Step Journey list to open a chapter.",
    }),
    defineField({
      name: "title",
      title: "Chapter title",
      type: "string",
      group: "story",
      validation: (Rule) => Rule.required().min(3).max(100),
    }),
    defineField({
      name: "slug",
      title: "Stable chapter address",
      type: "slug",
      group: "story",
      options: {
        source: "title",
        slugify: (value) =>
          value
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/(^-|-$)/g, ""),
        isUnique: async (slug, context) => {
          const id = context.document?._id?.replace(/^drafts\./, "");
          if (!id) return true;
          return context
            .getClient({ apiVersion: "2025-02-19" })
            .fetch(
              'count(*[_type == "journeyChapter" && slug.current == $slug && _id != $id && _id != $draftId]) == 0',
              { slug, id, draftId: `drafts.${id}` },
            );
        },
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "shortLabel",
      title: "Short chapter label",
      type: "string",
      group: "story",
      validation: (Rule) => Rule.required().max(70),
    }),
    defineField({
      name: "phase",
      title: "Journey section",
      type: "string",
      group: "story",
      readOnly: true,
      options: {
        list: [
          { title: "Before the Loom · Chapters 1–5", value: "preLoom" },
          { title: "At the Loom · Chapters 6–8", value: "onLoom" },
        ],
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "eyebrow",
      title: "Eyebrow (optional)",
      type: "string",
      group: "story",
    }),
    defineField({
      name: "intro",
      title: "Short story",
      type: "text",
      rows: 4,
      group: "story",
      validation: (Rule) => Rule.required().min(20).max(700),
      description: "The concise story shown with the chapter.",
    }),
    defineField({
      name: "body",
      title: "Additional story",
      type: "chapterBody",
      group: "story",
    }),
    defineField({
      name: "heroImage",
      title: "Featured documentary image",
      type: "documentaryImage",
      group: "media",
    }),
    defineField({
      name: "secondaryImage",
      title: "Second process image (for combined steps)",
      type: "documentaryImage",
      group: "media",
      description:
        "Optional second image for steps combining two processes (e.g. Journey & Gathering, Sorting & Dehairing, Carding & Combing, Hand Spinning & Doubling, Starching & Warping). When both images are uploaded, the chapter displays a 2-image carousel.",
    }),
    defineField({
      name: "documentaryVideo",
      title: "Documentary video",
      type: "mediaEmbed",
      group: "media",
      description: "Upload a clip or add a secure external link.",
    }),
    defineField({
      name: "audio",
      title: "Audio recording",
      type: "mediaEmbed",
      group: "media",
      description: "Upload a field recording or add a secure external link.",
    }),
    defineField({
      name: "artisans",
      title: "Related artisan profiles",
      type: "array",
      group: "people",
      of: [defineArrayMember({ type: "reference", weak: true, to: [{ type: "artisanProfile" }] })],
    }),
    defineField({
      name: "toolsAndMaterials",
      title: "Tools and materials",
      type: "array",
      group: "story",
      of: [defineArrayMember({ type: "string" })],
    }),
    defineField({ name: "locationLabel", title: "Location label", type: "string", group: "story" }),
    defineField({
      name: "artisanReviewStatus",
      title: "Artisan review",
      type: "string",
      group: "review",
      initialValue: "needsReview",
      options: {
        list: [
          { title: "Needs review", value: "needsReview" },
          { title: "Verified with artisans", value: "verified" },
        ],
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "publicationStatus",
      title: "Website publication",
      type: "string",
      group: "review",
      initialValue: "draft",
      options: {
        list: [
          { title: "Draft — hidden from the website", value: "draft" },
          { title: "Published after review", value: "published" },
        ],
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "editorialNotes",
      title: "Private editorial notes",
      type: "text",
      rows: 4,
      group: "review",
      description: "Notes for editors; do not enter sensitive personal information.",
    }),
  ],
  validation: (Rule) =>
    Rule.custom((document) => {
      if (document?.["publicationStatus"] !== "published") return true;
      if (document["artisanReviewStatus"] !== "verified") {
        return "Mark the chapter as verified with artisans before publishing.";
      }
      if (!document["intro"]) return "Add the reviewed short story before publishing.";
      return true;
    }),
  preview: {
    select: { title: "title", subtitle: "stepNumber", media: "heroImage" },
    prepare({ title, subtitle, media }) {
      return {
        title: `${String(subtitle ?? "").padStart(2, "0")} · ${title ?? "Untitled chapter"}`,
        media,
      };
    },
  },
});

export const siteSettingsSchema = defineType({
  name: "siteSettings",
  title: "Website settings and homepage",
  type: "document",
  groups: [
    { name: "identity", title: "Website identity", default: true },
    { name: "hero", title: "Homepage introduction" },
    { name: "story", title: "Shawl story section" },
    { name: "origin", title: "Origin plateau section" },
    { name: "navigation", title: "Navigation" },
    { name: "preservation", title: "Preservation call to action" },
    { name: "footer", title: "Footer and contact" },
    { name: "seo", title: "Search and social sharing" },
  ],
  fields: [
    defineField({
      name: "brandName",
      title: "Website name",
      type: "string",
      group: "identity",
      initialValue: "Discovering Roots",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "logo",
      title: "Logo",
      type: "documentaryImage",
      group: "identity",
      description: "Optional. Use a credited image with meaningful alternative text.",
    }),
    defineField({
      name: "tagline",
      title: "Short description",
      type: "text",
      rows: 2,
      group: "identity",
    }),
    defineField({
      name: "journeyCanvasBackground",
      title: "Journey Canvas Background",
      type: "documentaryImage",
      group: "hero",
      description: "Photograph displayed behind the interactive boat journey map.",
    }),
    defineField({
      name: "hero",
      title: "Homepage introduction",
      type: "object",
      group: "hero",
      fields: [
        defineField({ name: "eyebrow", title: "Small introduction", type: "string" }),
        defineField({
          name: "title",
          title: "Main heading",
          type: "string",
          validation: (Rule) => Rule.required(),
        }),
        defineField({ name: "titleEmphasis", title: "Italic heading phrase", type: "string" }),
        defineField({
          name: "intro",
          title: "Short introduction",
          type: "text",
          rows: 3,
          validation: (Rule) => Rule.required(),
        }),
        defineField({
          name: "ctaLabel",
          title: "Journey link label",
          type: "string",
          validation: (Rule) => Rule.required(),
        }),
        defineField({ name: "image", title: "Hero landscape", type: "documentaryImage" }),
      ],
    }),
    defineField({
      name: "storySection",
      title: "Shawl story section",
      type: "object",
      group: "story",
      description: "Controls the story introduction right below the main hero image.",
      fields: [
        defineField({
          name: "eyebrow",
          title: "Section label",
          type: "string",
          initialValue: "The Story",
        }),
        defineField({
          name: "heading",
          title: "Main heading",
          type: "string",
          initialValue: "The shawl is a map of its own making.",
        }),
        defineField({
          name: "body",
          title: "Story description",
          type: "text",
          rows: 3,
          initialValue:
            "Its embroidery depicts landscape, goats, people, hand processes and the loom. We follow that thread, chapter by chapter, through the hands that make it.",
        }),
        defineField({
          name: "slides",
          title: "Story animation slides",
          type: "array",
          description:
            "Ordered close-up photos and the full shawl shown in the fade-in/fade-out story sequence. Leave empty to use the built-in default sequence.",
          of: [
            defineArrayMember({
              type: "object",
              name: "storySlide",
              title: "Story slide",
              fields: [
                defineField({
                  name: "image",
                  title: "Slide image",
                  type: "documentaryImage",
                  validation: (Rule) => Rule.required(),
                }),
                defineField({
                  name: "label",
                  title: "Step label",
                  type: "string",
                  description: "Short label shown above the caption (e.g. 01 · Ladakh Highlands).",
                  validation: (Rule) => Rule.required(),
                }),
                defineField({
                  name: "caption",
                  title: "Slide caption",
                  type: "text",
                  rows: 2,
                  validation: (Rule) => Rule.required(),
                }),
              ],
              preview: {
                select: { title: "label", subtitle: "caption", media: "image" },
              },
            }),
          ],
        }),
      ],
    }),
    defineField({
      name: "originSection",
      title: "Origin plateau section",
      type: "object",
      group: "origin",
      description: "Controls the Changthang plateau origin section.",
      fields: [
        defineField({
          name: "eyebrow",
          title: "Section label",
          type: "string",
          initialValue: "Where the story begins",
        }),
        defineField({
          name: "heading",
          title: "Main heading",
          type: "string",
          initialValue: "A rare softness, shaped by life on the high plateau.",
        }),
        defineField({
          name: "paragraphOne",
          title: "First paragraph",
          type: "text",
          rows: 3,
          initialValue:
            "Long before a Pashmina rests on your shoulders, its story begins on the Changthang plateau. In the high-altitude cold, Changthangi goats grow a fine undercoat, carefully combed by pastoral communities during the seasonal moult.",
        }),
        defineField({
          name: "paragraphTwo",
          title: "Second paragraph",
          type: "text",
          rows: 3,
          initialValue:
            "That delicate fibre is the first chapter of a shawl to be treasured—and a way to feel closer to the place and people behind it.",
        }),
      ],
    }),
    defineField({
      name: "navigation",
      title: "Navigation links",
      type: "array",
      group: "navigation",
      of: [
        defineArrayMember({
          type: "object",
          fields: [
            defineField({
              name: "label",
              title: "Link label",
              type: "string",
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: "href",
              title: "Page section or HTTPS link",
              type: "string",
              validation: (Rule) =>
                Rule.required().custom((value) =>
                  typeof value === "string" && (value.startsWith("#") || /^https:\/\//.test(value))
                    ? true
                    : "Use a page section such as #craft or a secure HTTPS link.",
                ),
            }),
          ],
          preview: { select: { title: "label", subtitle: "href" } },
        }),
      ],
    }),
    defineField({
      name: "preservationCta",
      title: "Preservation call to action",
      type: "object",
      group: "preservation",
      fields: [
        defineField({ name: "eyebrow", title: "Section label", type: "string" }),
        defineField({ name: "heading", title: "Heading", type: "string" }),
        defineField({ name: "body", title: "Description", type: "text", rows: 4 }),
        defineField({ name: "statement", title: "Highlighted statement", type: "text", rows: 3 }),
        defineField({ name: "buttonLabel", title: "Button label", type: "string" }),
        defineField({
          name: "buttonHref",
          title: "Button destination",
          type: "url",
          validation: (Rule) => Rule.uri({ scheme: ["https", "mailto"] }),
        }),
        defineField({ name: "impactNote", title: "Impact note", type: "text", rows: 2 }),
      ],
    }),
    defineField({
      name: "footer",
      title: "Footer",
      type: "object",
      group: "footer",
      fields: [defineField({ name: "text", title: "Footer description", type: "text", rows: 3 })],
    }),
    defineField({
      name: "contact",
      title: "Contact details",
      type: "object",
      group: "footer",
      fields: [
        defineField({
          name: "email",
          title: "Public email",
          type: "string",
          validation: (Rule) => Rule.email(),
        }),
        defineField({ name: "phone", title: "Public phone (optional)", type: "string" }),
      ],
    }),
    defineField({
      name: "socialLinks",
      title: "Social links",
      type: "array",
      group: "footer",
      of: [
        defineArrayMember({
          type: "object",
          fields: [
            defineField({
              name: "platform",
              title: "Platform name",
              type: "string",
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: "url",
              title: "Secure profile URL",
              type: "url",
              validation: (Rule) => Rule.required().uri({ scheme: ["https"] }),
            }),
          ],
          preview: { select: { title: "platform", subtitle: "url" } },
        }),
      ],
    }),
    defineField({
      name: "seo",
      title: "Search and social sharing",
      type: "object",
      group: "seo",
      fields: [
        defineField({
          name: "title",
          title: "Search title",
          type: "string",
          validation: (Rule) => Rule.max(70),
        }),
        defineField({
          name: "description",
          title: "Search description",
          type: "text",
          rows: 3,
          validation: (Rule) => Rule.max(180),
        }),
        defineField({
          name: "defaultShareImage",
          title: "Default sharing image",
          type: "documentaryImage",
        }),
      ],
    }),
    defineField({
      name: "commerce",
      title: "Collection and commerce notices",
      type: "object",
      group: "seo",
      fields: [
        defineField({
          name: "inrCheckoutNotice",
          title: "INR checkout disclosure",
          type: "string",
          initialValue: "All prices are listed and charged in INR.",
        }),
        defineField({
          name: "internationalCustomsNotice",
          title: "International customs and duties notice",
          type: "text",
          rows: 3,
        }),
        defineField({
          name: "defaultCareInstructions",
          title: "Default shawl care instructions",
          type: "text",
          rows: 3,
        }),
        defineField({
          name: "defaultShippingSummary",
          title: "Default shipping summary",
          type: "text",
          rows: 3,
        }),
      ],
    }),
  ],
  preview: {
    select: { title: "brandName" },
    prepare: ({ title }) => ({ title: title ?? "Website settings" }),
  },
});

export const artisanProfileSchema = defineType({
  name: "artisanProfile",
  title: "Artisan profile",
  type: "document",
  groups: [
    { name: "profile", title: "Profile", default: true },
    { name: "stories", title: "Story and quotation" },
    { name: "consent", title: "Consent and publication" },
  ],
  fields: [
    defineField({
      name: "displayName",
      title: "Name to publish",
      type: "string",
      group: "profile",
    }),
    defineField({
      name: "portrait",
      title: "Portrait",
      type: "documentaryImage",
      group: "profile",
    }),
    defineField({ name: "biography", title: "Biography", type: "text", rows: 4, group: "profile" }),
    defineField({ name: "role", title: "Craft specialization", type: "string", group: "profile" }),
    defineField({ name: "location", title: "Location", type: "string", group: "profile" }),
    defineField({
      name: "personalStory",
      title: "Personal story",
      type: "text",
      rows: 6,
      group: "stories",
    }),
    defineField({ name: "quote", title: "Quotation", type: "text", rows: 3, group: "stories" }),
    defineField({
      name: "quoteConsent",
      title: "Separate quote consent granted",
      type: "boolean",
      initialValue: false,
      group: "consent",
      description: "Must be explicitly enabled independently of identity consent.",
    }),
    defineField({
      name: "consentStatus",
      title: "Identity consent",
      type: "string",
      initialValue: "pending",
      group: "consent",
      options: {
        list: [
          { title: "Pending — do not publish identity", value: "pending" },
          { title: "Granted", value: "granted" },
          { title: "Withdrawn — remove identifying material", value: "withdrawn" },
        ],
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "publicationStatus",
      title: "Website publication",
      type: "string",
      initialValue: "draft",
      group: "consent",
      options: {
        list: [
          { title: "Draft — hidden from website", value: "draft" },
          { title: "Published on website", value: "published" },
          { title: "Withdrawn — hidden from website", value: "withdrawn" },
        ],
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "credit",
      title: "Portrait / story credit",
      type: "string",
      group: "profile",
    }),
    defineField({
      name: "relatedChapters",
      title: "Related journey chapters",
      type: "array",
      group: "stories",
      of: [defineArrayMember({ type: "reference", to: [{ type: "journeyChapter" }] })],
    }),
    defineField({
      name: "editorialNotes",
      title: "Private consent record or editorial notes",
      type: "text",
      rows: 4,
      group: "consent",
      description:
        "Do not enter sensitive personal data. Keep signed consent records in approved storage.",
    }),
  ],
  validation: (Rule) =>
    Rule.custom((document) => {
      const result = validateArtisanConsent(document);
      if (result !== true) return result;
      if (document?.["publicationStatus"] === "published") {
        if (document["consentStatus"] !== "granted") {
          return "Identity consent must be granted before this profile can be published.";
        }
        if (!document["displayName"])
          return "Add the agreed name or public name before publication.";
      }
      return true;
    }),
  preview: {
    select: { title: "displayName", subtitle: "role", media: "portrait" },
    prepare: ({ title, subtitle, media }) => ({
      title: title ?? "Unidentified artisan",
      subtitle: subtitle ?? "Craft specialization not set",
      media,
    }),
  },
});

export const shawlSchema = defineType({
  name: "shawl",
  title: "Shawl",
  type: "document",
  groups: [
    { name: "details", title: "Editorial details", default: true },
    { name: "commerce", title: "Catalogue & pricing" },
    { name: "craft", title: "Craft and provenance" },
    { name: "people", title: "Artisans and designer" },
    { name: "editorial", title: "Publication and notes" },
  ],
  fields: [
    defineField({
      name: "productId",
      title: "Stable product ID",
      type: "string",
      group: "commerce",
      description:
        "Immutable SKU key linking this editorial record to transactional inventory (e.g. dr-shawl-01).",
      validation: (Rule) => Rule.regex(/^[a-z0-9-]+$/, { name: "lowercase-hyphen" }),
    }),
    defineField({
      name: "title",
      title: "Shawl title",
      type: "string",
      group: "details",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "subtitle",
      title: "Subtitle",
      type: "string",
      group: "details",
    }),
    defineField({
      name: "slug",
      title: "Stable shawl slug",
      type: "slug",
      group: "details",
      options: { source: "title" },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "description",
      title: "Editorial description",
      type: "text",
      rows: 6,
      group: "details",
    }),
    defineField({
      name: "priceInr",
      title: "Price (INR)",
      type: "number",
      group: "commerce",
      description: "Whole Indian Rupees (INR). Used only when mirrored/verified in commerce DB.",
      validation: (Rule) => Rule.integer().min(0),
    }),
    defineField({
      name: "mainImage",
      title: "Main shawl photograph",
      type: "documentaryImage",
      group: "details",
    }),
    defineField({
      name: "gallery",
      title: "Gallery photographs",
      type: "array",
      group: "details",
      of: [defineArrayMember({ type: "documentaryImage" })],
    }),
    defineField({
      name: "dimensions",
      title: "Dimensions (display text)",
      type: "string",
      group: "commerce",
    }),
    defineField({
      name: "dimensionsStructured",
      title: "Dimensions with unit",
      type: "object",
      group: "commerce",
      fields: [
        defineField({ name: "width", title: "Width", type: "number" }),
        defineField({ name: "height", title: "Length / Height", type: "number" }),
        defineField({
          name: "unit",
          title: "Unit",
          type: "string",
          options: { list: ["in", "m", "cm"] },
        }),
      ],
    }),
    defineField({
      name: "materials",
      title: "Materials (only verified details)",
      type: "array",
      group: "craft",
      of: [defineArrayMember({ type: "string" })],
    }),
    defineField({
      name: "colors",
      title: "Colours",
      type: "array",
      group: "craft",
      of: [defineArrayMember({ type: "string" })],
    }),
    defineField({
      name: "weaveTechnique",
      title: "Weave technique",
      type: "string",
      group: "craft",
    }),
    defineField({
      name: "craftTechniqueRef",
      title: "Craft technique reference",
      type: "reference",
      group: "craft",
      weak: true,
      hidden: true,
      to: [{ type: "craftTechnique" }],
    }),
    defineField({
      name: "embroideryDetails",
      title: "Embroidery details",
      type: "text",
      rows: 3,
      group: "craft",
    }),
    defineField({
      name: "craftDetails",
      title: "Craft details (verified)",
      type: "text",
      rows: 4,
      group: "craft",
    }),
    defineField({
      name: "provenance",
      title: "Provenance (verified source only)",
      type: "text",
      rows: 3,
      group: "craft",
    }),
    defineField({
      name: "provenanceVerified",
      title: "Provenance verified with source",
      type: "boolean",
      initialValue: false,
      group: "craft",
    }),
    defineField({
      name: "designerCredit",
      title: "Designer attribution (verified)",
      type: "string",
      group: "people",
    }),
    defineField({
      name: "artisans",
      title: "Associated artisan profiles",
      type: "array",
      group: "people",
      of: [defineArrayMember({ type: "reference", weak: true, to: [{ type: "artisanProfile" }] })],
    }),
    defineField({
      name: "collectionRef",
      title: "Collection",
      type: "reference",
      group: "commerce",
      weak: true,
      hidden: true,
      to: [{ type: "collection" }],
    }),
    defineField({
      name: "filterTags",
      title: "Collection filters",
      type: "object",
      group: "commerce",
      fields: [
        defineField({ name: "naturalShades", title: "Natural Shades", type: "boolean" }),
        defineField({ name: "twoToneWeaves", title: "Two-Tone Weaves", type: "boolean" }),
        defineField({ name: "embroideredPieces", title: "Embroidered Pieces", type: "boolean" }),
        defineField({ name: "chusMish", title: "Chus-Mish", type: "boolean" }),
      ],
    }),
    defineField({
      name: "careInstructions",
      title: "Care instructions",
      type: "text",
      rows: 3,
      group: "commerce",
    }),
    defineField({
      name: "shippingInfo",
      title: "Shipping information",
      type: "text",
      rows: 3,
      group: "commerce",
    }),
    defineField({
      name: "featured",
      title: "Featured editorial spotlight",
      type: "boolean",
      initialValue: false,
      group: "editorial",
    }),
    defineField({
      name: "category",
      title: "Collection category",
      type: "string",
      group: "commerce",
      initialValue: "traditional-choices",
      options: {
        list: [
          { title: "Traditional Choices", value: "traditional-choices" },
          { title: "Masterworks", value: "masterworks" },
          { title: "Collector's Pieces", value: "collectors-pieces" },
        ],
      },
    }),
    defineField({
      name: "editorialAvailability",
      title: "Availability status",
      type: "string",
      initialValue: "availableForCatalogue",
      group: "commerce",
      description:
        "Editorial catalogue availability (Available or Out of stock). Transactional reservation locking will be enforced by the commerce database.",
      options: {
        list: [
          { title: "Available", value: "availableForCatalogue" },
          { title: "Out of stock", value: "outOfStock" },
          { title: "Exhibition archive only", value: "exhibitionOnly" },
          { title: "Archived", value: "archived" },
        ],
      },
    }),
    defineField({
      name: "needsOwnerConfirmation",
      title: "Needs owner confirmation",
      type: "boolean",
      initialValue: false,
      group: "editorial",
    }),
    defineField({
      name: "publicationStatus",
      title: "Website publication",
      type: "string",
      initialValue: "draft",
      group: "editorial",
      options: {
        list: [
          { title: "Draft — hidden", value: "draft" },
          { title: "Published", value: "published" },
          { title: "Archived", value: "archived" },
        ],
      },
    }),
    defineField({
      name: "editorialNotes",
      title: "Editorial notes",
      type: "text",
      rows: 4,
      group: "editorial",
    }),
  ],
  preview: {
    select: {
      title: "title",
      subtitle: "publicationStatus",
      priceInr: "priceInr",
      media: "mainImage",
    },
    prepare: ({ title, subtitle, priceInr, media }) => ({
      title: title ?? "Untitled shawl",
      subtitle: [subtitle, typeof priceInr === "number" ? `INR ${priceInr}` : undefined]
        .filter(Boolean)
        .join(" · "),
      media,
    }),
  },
});

export const documentaryMediaSchema = defineType({
  name: "documentaryMedia",
  title: "Documentary media",
  type: "document",
  groups: [
    { name: "asset", title: "Media asset", default: true },
    { name: "rights", title: "Credits and usage rights" },
    { name: "consent", title: "Consent and publication" },
  ],
  fields: [
    defineField({
      name: "title",
      title: "Media title",
      type: "string",
      group: "asset",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "kind",
      title: "Media type",
      type: "string",
      group: "asset",
      options: {
        list: [
          { title: "Image", value: "image" },
          { title: "Video", value: "video" },
          { title: "Audio", value: "audio" },
        ],
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "image",
      title: "Upload image",
      type: "documentaryImage",
      group: "asset",
      hidden: ({ document }) => document?.["kind"] !== "image",
    }),
    defineField({
      name: "file",
      title: "Upload video or audio",
      type: "file",
      group: "asset",
      options: { accept: "video/mp4,video/webm,audio/mpeg,audio/mp4,audio/wav,audio/ogg" },
      hidden: ({ document }) => document?.["kind"] !== "video" && document?.["kind"] !== "audio",
    }),
    defineField({ name: "alt", title: "Alternative text", type: "string", group: "asset" }),
    defineField({ name: "caption", title: "Caption", type: "string", group: "asset" }),
    defineField({
      name: "credit",
      title: "Credit / rights holder",
      type: "string",
      group: "rights",
    }),
    defineField({
      name: "usageRights",
      title: "Usage rights or licence",
      type: "text",
      rows: 3,
      group: "rights",
      description: "Record the agreed public-use terms or licence reference.",
    }),
    defineField({
      name: "consentStatus",
      title: "People / location consent",
      type: "string",
      initialValue: "pending",
      group: "consent",
      options: {
        list: [
          { title: "Pending — do not publish", value: "pending" },
          { title: "Granted", value: "granted" },
          { title: "Not applicable", value: "notApplicable" },
          { title: "Withdrawn — remove from website", value: "withdrawn" },
        ],
      },
    }),
    defineField({
      name: "publicationStatus",
      title: "Website publication",
      type: "string",
      initialValue: "draft",
      group: "consent",
      options: {
        list: [
          { title: "Draft — hidden", value: "draft" },
          { title: "Published", value: "published" },
          { title: "Withdrawn — hidden", value: "withdrawn" },
        ],
      },
    }),
    defineField({
      name: "externalUrl",
      title: "External HTTPS media URL",
      type: "url",
      group: "asset",
      validation: (Rule) => Rule.uri({ scheme: ["https"] }),
      hidden: ({ document }) => document?.["kind"] !== "video" && document?.["kind"] !== "audio",
    }),
    defineField({
      name: "editorialNotes",
      title: "Editorial notes",
      type: "text",
      rows: 4,
      group: "consent",
    }),
  ],
  validation: (Rule) =>
    Rule.custom((document) => {
      const result = validateMediaPublication(document);
      if (result !== true) return result;
      if (
        document?.["publicationStatus"] === "published" &&
        document["consentStatus"] !== "granted" &&
        document["consentStatus"] !== "notApplicable"
      ) {
        return "Record granted consent or mark consent as not applicable before publication.";
      }
      if (document?.["publicationStatus"] === "published") {
        const kind = document["kind"];
        const hasAsset =
          kind === "image"
            ? Boolean(document["image"])
            : Boolean(document["file"] || document["externalUrl"]);
        if (!hasAsset) return "Add the media asset before publication.";
        if (kind === "image" && !document["alt"]) {
          return "Add alternative text before publishing an image.";
        }
        if (!document["usageRights"]) {
          return "Record usage rights before publishing media.";
        }
      }
      return true;
    }),
  preview: { select: { title: "title", subtitle: "kind", media: "image" } },
});

export const visualPageSchema = defineType({
  name: "visualPage",
  title: "Visual page configuration",
  type: "document",
  groups: [
    { name: "page", title: "Page", default: true },
    { name: "configuration", title: "Visual layout" },
    { name: "seo", title: "Search and sharing" },
  ],
  fields: [
    defineField({
      name: "title",
      title: "Page title",
      type: "string",
      group: "page",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "slug",
      title: "Page path",
      type: "slug",
      group: "page",
      options: {
        source: "title",
        isUnique: async (slug, context) => {
          const id = context.document?._id?.replace(/^drafts\./, "");
          if (!id) return true;
          return context
            .getClient({ apiVersion: "2025-02-19" })
            .fetch(
              'count(*[_type == "visualPage" && slug.current == $slug && _id != $id && _id != $draftId]) == 0',
              { slug, id, draftId: `drafts.${id}` },
            );
        },
      },
      validation: (Rule) =>
        Rule.required().custom((value) => {
          if (!isRecord(value) || typeof value["current"] !== "string") {
            return "Enter a page path.";
          }
          return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value["current"]) &&
            !["api", "studio", "pages"].includes(value["current"])
            ? true
            : "Use a lowercase, hyphen-separated path that is not reserved.";
        }),
    }),
    defineField({
      name: "pageConfig",
      title: "Page configuration data",
      type: "text",
      rows: 14,
      group: "configuration",
      description:
        "Managed by the Visual Page Editor. Use the editor to arrange approved sections; avoid editing this data directly.",
      validation: (Rule) =>
        Rule.custom((value, context) => {
          if (!value) return true;
          try {
            const result = validateVisualPageData(JSON.parse(value));
            if (!result.success) return result.issues[0] || "Enter valid page configuration.";
            if (
              context.document?.["publicationStatus"] === "published" &&
              result.data?.content.length === 0
            ) {
              return "Add at least one page section before publication.";
            }
            return true;
          } catch {
            return "Enter valid page configuration.";
          }
        }),
    }),
    defineField({
      name: "publicationStatus",
      title: "Website publication",
      type: "string",
      group: "page",
      initialValue: "draft",
      options: {
        list: [
          { title: "Draft — hidden", value: "draft" },
          { title: "Published", value: "published" },
          { title: "Archived", value: "archived" },
        ],
      },
    }),
    defineField({
      name: "seo",
      title: "Search and social sharing",
      type: "object",
      group: "seo",
      fields: [
        defineField({
          name: "title",
          title: "Search title",
          type: "string",
          validation: (Rule) => Rule.max(70),
        }),
        defineField({
          name: "description",
          title: "Search description",
          type: "text",
          rows: 3,
          validation: (Rule) => Rule.max(180),
        }),
        defineField({ name: "shareImage", title: "Sharing image", type: "documentaryImage" }),
      ],
    }),
  ],
  preview: { select: { title: "title", subtitle: "slug.current" } },
});

export const craftTechniqueSchema = defineType({
  name: "craftTechnique",
  title: "Craft technique",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "Technique name",
      type: "string",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      options: { source: "title" },
      validation: (Rule) => Rule.required(),
    }),
    defineField({ name: "region", title: "Region or lineage", type: "string" }),
    defineField({ name: "summary", title: "Summary", type: "text", rows: 4 }),
    defineField({ name: "body", title: "Detailed notes", type: "chapterBody" }),
    defineField({ name: "heroImage", title: "Documentary image", type: "documentaryImage" }),
    defineField({
      name: "publicationStatus",
      title: "Website publication",
      type: "string",
      initialValue: "draft",
      options: {
        list: [
          { title: "Draft — hidden", value: "draft" },
          { title: "Published", value: "published" },
          { title: "Archived", value: "archived" },
        ],
      },
    }),
  ],
  preview: { select: { title: "title", subtitle: "region", media: "heroImage" } },
});

export const collectionSchema = defineType({
  name: "collection",
  title: "Collection",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "Collection title",
      type: "string",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      options: { source: "title" },
      validation: (Rule) => Rule.required(),
    }),
    defineField({ name: "subtitle", title: "Subtitle", type: "string" }),
    defineField({ name: "editorialIntro", title: "Editorial introduction", type: "text", rows: 4 }),
    defineField({ name: "seasonOrEdition", title: "Edition label", type: "string" }),
    defineField({ name: "heroImage", title: "Cover image", type: "documentaryImage" }),
    defineField({
      name: "shawls",
      title: "Included shawls",
      type: "array",
      of: [defineArrayMember({ type: "reference", weak: true, to: [{ type: "shawl" }] })],
    }),
    defineField({
      name: "publicationStatus",
      title: "Website publication",
      type: "string",
      initialValue: "draft",
      options: {
        list: [
          { title: "Draft — hidden", value: "draft" },
          { title: "Published", value: "published" },
          { title: "Archived", value: "archived" },
        ],
      },
    }),
  ],
  preview: { select: { title: "title", subtitle: "seasonOrEdition", media: "heroImage" } },
});

export const storySchema = defineType({
  name: "story",
  title: "Editorial story",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "Story title",
      type: "string",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      options: { source: "title" },
      validation: (Rule) => Rule.required(),
    }),
    defineField({ name: "eyebrow", title: "Eyebrow", type: "string" }),
    defineField({ name: "summary", title: "Summary", type: "text", rows: 3 }),
    defineField({ name: "body", title: "Story body", type: "chapterBody" }),
    defineField({ name: "coverImage", title: "Cover image", type: "documentaryImage" }),
    defineField({
      name: "relatedArtisans",
      title: "Related artisans",
      type: "array",
      of: [defineArrayMember({ type: "reference", weak: true, to: [{ type: "artisanProfile" }] })],
    }),
    defineField({
      name: "relatedShawls",
      title: "Related shawls",
      type: "array",
      of: [defineArrayMember({ type: "reference", weak: true, to: [{ type: "shawl" }] })],
    }),
    defineField({
      name: "publicationStatus",
      title: "Website publication",
      type: "string",
      initialValue: "draft",
      options: {
        list: [
          { title: "Draft — hidden", value: "draft" },
          { title: "Published", value: "published" },
          { title: "Archived", value: "archived" },
        ],
      },
    }),
  ],
  preview: { select: { title: "title", subtitle: "eyebrow", media: "coverImage" } },
});

export const schemaTypes = [
  documentaryImage,
  mediaEmbed,
  portableText,
  siteSettingsSchema,
  journeyChapterSchema,
  artisanProfileSchema,
  shawlSchema,
  craftTechniqueSchema,
  collectionSchema,
  storySchema,
  documentaryMediaSchema,
  visualPageSchema,
];

export const studioSchemaNames = schemaTypes.map((schema) => schema.name);
