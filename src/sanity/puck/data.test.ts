import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import {
  emptyVisualPageData,
  isValidVisualPageSlug,
  normalizeVisualPageSlug,
  parseVisualPageData,
  validateVisualPageData,
} from "./data";
import { createVisualPageConfig } from "./components";

const hero = {
  type: "Hero",
  id: "hero-1",
  props: {
    eyebrow: "Discovering Roots",
    title: "A thread that carries generations",
    emphasis: "generations",
    body: "A documented journey through the craft.",
    imageId: "",
    imageAlt: "Documentary landscape",
    ctaLabel: "Follow the thread",
    ctaHref: "#craft",
  },
};

const textImage = {
  type: "TextImage",
  id: "text-image-1",
  props: {
    heading: "A story shaped by hand",
    body: "Add verified documentary text for this section.",
    imageId: "",
    imageAlt: "Documentary image",
    caption: "",
    imageSide: "right",
  },
};

describe("Puck visual-page data", () => {
  it("accepts a valid allowlisted page and normalizes its root props", () => {
    const result = validateVisualPageData({
      ...emptyVisualPageData,
      content: [hero],
    });

    expect(result.success).toBe(true);
    if (!result.success) throw new Error("Valid fixture was rejected.");
    expect(result.data.content).toEqual([hero]);
    expect(result.data.root.props?.title).toBe("");
  });

  it("rejects unsafe links, unapproved components, and duplicate section ids", () => {
    expect(
      validateVisualPageData({
        ...emptyVisualPageData,
        content: [{ ...hero, props: { ...hero.props, ctaHref: "javascript:alert(1)" } }],
      }).success,
    ).toBe(false);
    expect(
      validateVisualPageData({
        ...emptyVisualPageData,
        content: [{ ...hero, type: "ArbitraryHtml" }],
      }).success,
    ).toBe(false);
    expect(
      validateVisualPageData({
        ...emptyVisualPageData,
        content: [hero, { ...hero }],
      }).issues.join(" "),
    ).toContain("unique identifier");
  });

  it("rejects oversized or malformed stored data without throwing", () => {
    expect(parseVisualPageData("{not-json")).toBeUndefined();
    expect(
      validateVisualPageData({
        ...emptyVisualPageData,
        content: [{ ...hero, props: { ...hero.props, body: "x".repeat(10_001) } }],
      }).success,
    ).toBe(false);
  });

  it("accepts allowlisted typography settings for Text and image headings", () => {
    const result = validateVisualPageData({
      ...emptyVisualPageData,
      content: [
        {
          ...textImage,
          props: {
            ...textImage.props,
            headingSize: "large",
            headingWeight: "semibold",
            headingStyle: "italic",
          },
        },
      ],
    });

    expect(result.success).toBe(true);
    if (!result.success) throw new Error("Valid Text and image typography was rejected.");
    expect(result.data.content[0]?.props).toMatchObject({
      headingSize: "large",
      headingWeight: "semibold",
      headingStyle: "italic",
    });
  });

  it("renders the selected heading typography with predefined classes", () => {
    const config = createVisualPageConfig([], [], [], []);
    const rendered = config.components.TextImage.render({
      id: "text-image-test",
      heading: "A story shaped by hand",
      headingSize: "large",
      headingWeight: "semibold",
      headingStyle: "italic",
      body: "Add verified documentary text for this section.",
      imageId: "",
      imageAlt: "Documentary image",
      caption: "",
      imageSide: "right",
      puck: {
        isEditing: false,
        dragRef: null,
        metadata: {},
        renderDropZone: () => null,
      },
    });

    expect(renderToStaticMarkup(rendered)).toContain(
      '<h2 class="leading-tight text-5xl md:text-6xl font-semibold italic">',
    );
  });

  it("rejects unsupported Text and image typography values", () => {
    const invalidSettings = [
      { headingSize: "extra-large" },
      { headingWeight: "bold" },
      { headingStyle: "oblique" },
      { headingSize: "text-[100px]" },
    ];

    for (const settings of invalidSettings) {
      expect(
        validateVisualPageData({
          ...emptyVisualPageData,
          content: [{ ...textImage, props: { ...textImage.props, ...settings } }],
        }).success,
      ).toBe(false);
    }
  });

  it("normalizes older Text and image blocks to the default heading typography", () => {
    const result = validateVisualPageData({
      ...emptyVisualPageData,
      content: [hero, textImage],
    });

    expect(result.success).toBe(true);
    if (!result.success) throw new Error("A page with older block data was rejected.");
    expect(result.data.content[0]).toEqual(hero);
    expect(result.data.content[1]?.props).toMatchObject({
      headingSize: "medium",
      headingWeight: "normal",
      headingStyle: "normal",
    });
  });

  it("normalizes editor-entered paths and rejects reserved or malformed paths", () => {
    expect(normalizeVisualPageSlug("A New Page!")).toBe("a-new-page");
    expect(isValidVisualPageSlug("a-new-page")).toBe(true);
    expect(isValidVisualPageSlug("studio")).toBe(false);
    expect(isValidVisualPageSlug("two words")).toBe(false);
  });

  it("defines only controlled content blocks and keeps all journey steps selectable", () => {
    const config = createVisualPageConfig(
      [],
      [],
      [],
      [],
      [
        ...Array.from({ length: 8 }, (_, index) => ({
          label: `${index + 1}. Chapter ${index + 1}`,
          value: String(index + 1),
        })),
      ],
    );

    expect(Object.keys(config.components)).toEqual([
      "Hero",
      "TextImage",
      "EditorialGallery",
      "DocumentaryVideo",
      "ArtisanProfile",
      "Quote",
      "Journey",
      "ChapterContent",
      "ShawlCollection",
      "Preservation",
      "CallToAction",
      "Footer",
    ]);
    expect(config.components.ChapterContent.defaultProps).toMatchObject({ chapterId: "1" });
    expect(config.components.ChapterContent.fields?.chapterId).toMatchObject({
      type: "select",
      options: expect.arrayContaining([
        { label: "1. Chapter 1", value: "1" },
        { label: "8. Chapter 8", value: "8" },
      ]),
    });
    expect(config.components.TextImage.defaultProps).toMatchObject({
      headingSize: "medium",
      headingWeight: "normal",
      headingStyle: "normal",
    });
    expect(config.components.TextImage.fields?.headingSize).toMatchObject({
      type: "select",
      label: "Heading font size",
      options: [
        { label: "Small", value: "small" },
        { label: "Medium", value: "medium" },
        { label: "Large", value: "large" },
      ],
    });
    expect(config.components.TextImage.fields?.headingWeight).toMatchObject({
      type: "select",
      label: "Heading font weight",
      options: [
        { label: "Normal", value: "normal" },
        { label: "Medium", value: "medium" },
        { label: "Semibold", value: "semibold" },
      ],
    });
    expect(config.components.TextImage.fields?.headingStyle).toMatchObject({
      type: "select",
      label: "Heading font style",
      options: [
        { label: "Normal", value: "normal" },
        { label: "Italic", value: "italic" },
      ],
    });
  });
});
