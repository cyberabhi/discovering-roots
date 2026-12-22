import { defineConfig, definePlugin } from "sanity";
import type { NewDocumentOptionsContext, TemplateItem } from "sanity";
import { presentationTool } from "sanity/presentation";
import { structureTool } from "sanity/structure";
import { chapters as demoChapters } from "@/data/chapters";
import { JOURNEY_STEPS } from "./journey";
import { wrapShawlPublishAction } from "./actions";
import { collectorsImportTool } from "./collectors-import/tool";
import { masterworksImportTool } from "./masterworks-import/tool";
import { visualPageTool } from "./puck/tool";
import { schemaTypes } from "./schemaTypes";
import { studioStructure } from "./structure";

export const chapterInitialValueTemplates = JOURNEY_STEPS.map((step) => {
  const demo = demoChapters.find((chapter) => chapter.number === step.number);
  return {
    id: `journeyChapter-${step.number}`,
    title: `Chapter ${step.number}: ${step.title}`,
    schemaType: "journeyChapter",
    value: {
      stepNumber: step.number,
      title: step.title,
      slug: { _type: "slug", current: step.slug },
      phase: step.phase,
      shortLabel: step.kicker,
      intro: demo?.story ?? "",
      artisanReviewStatus: "needsReview",
    },
  };
});

export const shawlCategoryTemplates = [
  {
    id: "shawl-traditional-choices",
    title: "Traditional Choices Shawl",
    schemaType: "shawl",
    value: {
      category: "traditional-choices",
      publicationStatus: "draft",
      editorialAvailability: "availableForCatalogue",
    },
  },
  {
    id: "shawl-masterworks",
    title: "Masterworks Shawl",
    schemaType: "shawl",
    value: {
      category: "masterworks",
      publicationStatus: "draft",
      editorialAvailability: "availableForCatalogue",
    },
  },
  {
    id: "shawl-collectors-pieces",
    title: "Collector's Pieces Shawl",
    schemaType: "shawl",
    value: {
      category: "collectors-pieces",
      publicationStatus: "draft",
      editorialAvailability: "availableForCatalogue",
    },
  },
];

const fixedDocumentTypes = new Set([
  "siteSettings",
  "journeyChapter",
  "visualPage",
  "collection",
  "craftTechnique",
  "story",
]);

export function filterNewDocumentOptions(
  previous: TemplateItem[],
  { creationContext }: Pick<NewDocumentOptionsContext, "creationContext">,
): TemplateItem[] {
  if (creationContext.type === "global") {
    const fixedTemplateIds = new Set([
      "siteSettings",
      "journeyChapter",
      "visualPage",
      "collection",
      "craftTechnique",
      "story",
      ...chapterInitialValueTemplates.map(({ id }) => id),
    ]);
    return previous.filter((option) => !fixedTemplateIds.has(option.templateId));
  }
  if (creationContext.type === "structure" && fixedDocumentTypes.has(creationContext.schemaType)) {
    return [];
  }
  return previous;
}

export const studioConfig = defineConfig({
  name: "discovering-roots",
  title: "Discovering Roots",
  projectId: "1md6mwa7",
  dataset: "production",
  basePath: "/studio",
  plugins: [
    definePlugin({
      name: "discovering-roots-visual-page-editor",
      tools: [visualPageTool, masterworksImportTool, collectorsImportTool],
    })(),
    structureTool({ structure: studioStructure }),
    presentationTool({
      title: "Preview and Draft Review",
      previewUrl: {
        initial: ({ origin }) => origin,
        previewMode: {
          enable: "/api/preview/enable",
          disable: "/api/preview/disable",
        },
      },
      resolve: {
        mainDocuments: [
          { type: "visualPage", route: "/pages/:slug" },
          { type: "shawl", route: "/collection/:slug" },
          { type: "collection", route: "/collection" },
        ],
      },
    }),
  ],
  schema: {
    types: schemaTypes,
    templates: (previous) => [
      ...previous.filter((template) => template.schemaType !== "journeyChapter"),
      ...chapterInitialValueTemplates,
      ...shawlCategoryTemplates,
    ],
  },
  document: {
    newDocumentOptions: filterNewDocumentOptions,
    actions: (previous, { schemaType }) => {
      const filtered =
        schemaType === "journeyChapter" || schemaType === "siteSettings"
          ? previous.filter(({ action }) => action !== "delete")
          : previous;
      if (schemaType === "shawl") {
        return filtered.map((actionComponent) =>
          actionComponent.action === "publish"
            ? wrapShawlPublishAction(actionComponent)
            : actionComponent,
        );
      }
      return filtered;
    },
  },
});
