import { describe, expect, it } from "vitest";
import {
  CHAPTERS_QUERY,
  COLLECTION_PAGE_QUERY,
  COLLECTION_SHAWLS_QUERY,
  FEATURED_SHAWL_QUERY,
  HOMEPAGE_COLLECTION_SHAWLS_QUERY,
  SETTINGS_QUERY,
  SHAWL_BY_SLUG_QUERY,
} from "@/lib/sanity/queries";
import {
  JOURNEY_STEPS,
  journeyChapterId,
  validateArtisanConsent,
  validateJourneyStepNumber,
  validateMediaPublication,
} from "./journey";
import {
  chapterInitialValueTemplates,
  filterNewDocumentOptions,
  shawlCategoryTemplates,
} from "./config";
import { hasEditorialWriteAccess } from "./access";
import { PUBLISHING_QUEUE_FILTER, PUBLISHING_QUEUE_TYPES } from "./structure";
import {
  artisanProfileSchema,
  collectionSchema,
  craftTechniqueSchema,
  documentaryMediaSchema,
  journeyChapterSchema,
  siteSettingsSchema,
  shawlSchema,
  storySchema,
  studioSchemaNames,
  visualPageSchema,
} from "./schemaTypes";

describe("Sanity Studio schemas", () => {
  it("registers the content types required by the Studio", () => {
    expect(studioSchemaNames).toEqual([
      "documentaryImage",
      "mediaEmbed",
      "chapterBody",
      "siteSettings",
      "journeyChapter",
      "artisanProfile",
      "shawl",
      "craftTechnique",
      "collection",
      "story",
      "documentaryMedia",
      "visualPage",
    ]);
  });

  it("includes the expected editorial fields and media replacement options", () => {
    const journeyFields = journeyChapterSchema.fields.map(({ name }) => name);
    const artisanFields = artisanProfileSchema.fields.map(({ name }) => name);
    const mediaFields = documentaryMediaSchema.fields.map(({ name }) => name);
    const settingsFields = siteSettingsSchema.fields.map(({ name }) => name);
    const shawlFields = shawlSchema.fields.map(({ name }) => name);
    const pageFields = visualPageSchema.fields.map(({ name }) => name);
    const craftFields = craftTechniqueSchema.fields.map(({ name }) => name);
    const collectionFields = collectionSchema.fields.map(({ name }) => name);
    const storyFields = storySchema.fields.map(({ name }) => name);

    expect(journeyFields).toEqual(
      expect.arrayContaining([
        "stepNumber",
        "artisans",
        "publicationStatus",
        "artisanReviewStatus",
      ]),
    );
    expect(artisanFields).toEqual(
      expect.arrayContaining([
        "consentStatus",
        "quoteConsent",
        "publicationStatus",
        "relatedChapters",
      ]),
    );
    expect(mediaFields).toEqual(
      expect.arrayContaining(["image", "file", "externalUrl", "credit", "usageRights"]),
    );
    expect(settingsFields).toEqual(
      expect.arrayContaining([
        "brandName",
        "hero",
        "journeyCanvasBackground",
        "navigation",
        "preservationCta",
        "footer",
        "seo",
        "commerce",
      ]),
    );
    expect(
      siteSettingsSchema.fields.find(({ name }) => name === "journeyCanvasBackground"),
    ).toMatchObject({
      title: "Journey Canvas Background",
      type: "documentaryImage",
      group: "hero",
    });
    expect(shawlFields).toEqual(
      expect.arrayContaining([
        "productId",
        "category",
        "subtitle",
        "priceInr",
        "dimensionsStructured",
        "materials",
        "colors",
        "weaveTechnique",
        "embroideryDetails",
        "designerCredit",
        "careInstructions",
        "shippingInfo",
        "featured",
        "editorialAvailability",
        "provenance",
        "artisans",
        "publicationStatus",
      ]),
    );
    expect(craftFields).toEqual(expect.arrayContaining(["title", "slug", "publicationStatus"]));
    expect(collectionFields).toEqual(
      expect.arrayContaining(["title", "slug", "shawls", "publicationStatus"]),
    );
    expect(storyFields).toEqual(
      expect.arrayContaining(["title", "slug", "body", "publicationStatus"]),
    );
    expect(pageFields).toEqual(expect.arrayContaining(["slug", "pageConfig", "seo"]));
  });

  it("defines exactly eight fixed, stable journey slots in process order", () => {
    expect(JOURNEY_STEPS).toHaveLength(8);
    expect(JOURNEY_STEPS.map(({ number }) => number)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(new Set(JOURNEY_STEPS.map(({ slug }) => slug)).size).toBe(8);
    expect(JOURNEY_STEPS.slice(0, 5).every(({ phase }) => phase === "preLoom")).toBe(true);
    expect(JOURNEY_STEPS.slice(5).every(({ phase }) => phase === "onLoom")).toBe(true);
    expect(JOURNEY_STEPS[1]?.title).toBe("Journey and Gathering");
    expect(JOURNEY_STEPS[7]?.title).toBe("Finishing");
    expect(JOURNEY_STEPS.map(({ number }) => journeyChapterId(number))).toEqual([
      "journeyChapter-01",
      "journeyChapter-02",
      "journeyChapter-03",
      "journeyChapter-04",
      "journeyChapter-05",
      "journeyChapter-06",
      "journeyChapter-07",
      "journeyChapter-08",
    ]);
    expect(chapterInitialValueTemplates.map(({ id }) => id)).toHaveLength(8);
    expect(shawlCategoryTemplates.map(({ id }) => id)).toEqual([
      "shawl-traditional-choices",
      "shawl-masterworks",
      "shawl-collectors-pieces",
    ]);
  });

  it("keeps fixed chapter and singleton records out of generic create menus", () => {
    const options = [
      { templateId: "journeyChapter-1" },
      { templateId: "journeyChapter-2" },
      { templateId: "siteSettings" },
      { templateId: "visualPage" },
      { templateId: "collection" },
      { templateId: "craftTechnique" },
      { templateId: "story" },
      { templateId: "artisanProfile" },
    ];
    expect(
      filterNewDocumentOptions(options, {
        creationContext: { type: "global" },
      } as const),
    ).toEqual([{ templateId: "artisanProfile" }]);
    expect(
      filterNewDocumentOptions(options, {
        creationContext: { type: "structure", schemaType: "visualPage" },
      } as const),
    ).toEqual([]);
    expect(
      filterNewDocumentOptions(options, {
        creationContext: { type: "structure", schemaType: "journeyChapter" },
      } as const),
    ).toEqual([]);
  });

  it("limits the visual page editing interface to Sanity editors and administrators", () => {
    const userWith = (...names: string[]) => ({
      roles: names.map((name) => ({ name, title: name })),
    });

    expect(hasEditorialWriteAccess(null)).toBe(false);
    expect(hasEditorialWriteAccess(userWith("viewer"))).toBe(false);
    expect(hasEditorialWriteAccess(userWith("contributor"))).toBe(false);
    expect(hasEditorialWriteAccess(userWith("editor"))).toBe(true);
    expect(hasEditorialWriteAccess(userWith("administrator"))).toBe(true);
    expect(hasEditorialWriteAccess(userWith("viewer", "editor"))).toBe(true);
  });

  it("includes each publication-status document in the editorial review queue", () => {
    expect(PUBLISHING_QUEUE_TYPES).toEqual([
      "journeyChapter",
      "artisanProfile",
      "shawl",
      "documentaryMedia",
      "visualPage",
    ]);
    expect(PUBLISHING_QUEUE_FILTER).toContain('publicationStatus == "draft"');
    for (const type of PUBLISHING_QUEUE_TYPES) {
      expect(PUBLISHING_QUEUE_FILTER).toContain(type);
    }
  });

  it("rejects invalid chapter numbers", () => {
    expect(validateJourneyStepNumber(1)).toBe(true);
    expect(validateJourneyStepNumber(8)).toBe(true);
    expect(validateJourneyStepNumber(0)).toBeTruthy();
    expect(validateJourneyStepNumber(9)).toBeTruthy();
    expect(validateJourneyStepNumber(1.5)).toBeTruthy();
    expect(validateJourneyStepNumber("1")).toBeTruthy();
  });

  it("requires identity and separate quote consent for artisan content", () => {
    expect(validateArtisanConsent({ displayName: "Editorial placeholder" })).toContain(
      "Identity consent",
    );
    expect(
      validateArtisanConsent({
        displayName: "Consented name",
        consentStatus: "granted",
        quote: "Unapproved quote",
        quoteConsent: false,
      }),
    ).toContain("Separate quote consent");
    expect(
      validateArtisanConsent({
        displayName: "Consented name",
        consentStatus: "granted",
        quote: "Approved quote",
        quoteConsent: true,
      }),
    ).toBe(true);
  });

  it("requires rights, credit and consent before media publication", () => {
    expect(
      validateMediaPublication({
        publicationStatus: "published",
        consentStatus: "pending",
        credit: "Photographer",
      }),
    ).toContain("consent");
    expect(
      validateMediaPublication({
        publicationStatus: "published",
        consentStatus: "granted",
      }),
    ).toContain("credit");
    expect(
      validateMediaPublication({
        publicationStatus: "published",
        consentStatus: "notApplicable",
        credit: "Photographer",
      }),
    ).toBe(true);
  });

  it("keeps unverified chapters and unpublished collections off the public homepage query", () => {
    expect(CHAPTERS_QUERY).toContain('publicationStatus == "published"');
    expect(CHAPTERS_QUERY).toContain('artisanReviewStatus == "verified"');
    expect(CHAPTERS_QUERY).toContain('$preview == true || publicationStatus == "published"');
    expect(CHAPTERS_QUERY).toContain('"quote": select(quoteConsent == true => quote)');
    expect(FEATURED_SHAWL_QUERY).toContain('publicationStatus == "published"');
    expect(FEATURED_SHAWL_QUERY).toContain("$preview == true");
    expect(COLLECTION_PAGE_QUERY).toContain('publicationStatus == "published"');
    expect(COLLECTION_PAGE_QUERY).toContain("$preview == true");
    expect(COLLECTION_SHAWLS_QUERY).toContain('publicationStatus == "published"');
    expect(COLLECTION_SHAWLS_QUERY).toContain("$preview == true");
    expect(SHAWL_BY_SLUG_QUERY).toContain('publicationStatus == "published"');
    expect(SHAWL_BY_SLUG_QUERY).toContain("$preview == true");
    expect(HOMEPAGE_COLLECTION_SHAWLS_QUERY).toContain('publicationStatus == "published"');
    expect(HOMEPAGE_COLLECTION_SHAWLS_QUERY).toContain("$preview == true");
    expect(SETTINGS_QUERY).toContain("journeyCanvasBackground{ asset, alt, caption, credit }");
  });

  it("marks shawl reference fields as weak so drafts can publish independently", () => {
    const collectionField = shawlSchema.fields.find(({ name }) => name === "collectionRef");
    const techniqueField = shawlSchema.fields.find(({ name }) => name === "craftTechniqueRef");
    const artisansField = shawlSchema.fields.find(({ name }) => name === "artisans") as
      { of?: Array<{ weak?: boolean }> } | undefined;

    expect((collectionField as { weak?: boolean } | undefined)?.weak).toBe(true);
    expect((techniqueField as { weak?: boolean } | undefined)?.weak).toBe(true);
    expect(artisansField?.of?.[0]?.weak).toBe(true);
  });
});
