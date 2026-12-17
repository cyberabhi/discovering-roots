import { lazy, Suspense } from "react";
import type { Tool } from "sanity";

const CatalogueImportView = lazy(() =>
  import("./CatalogueImportTool").then(({ CatalogueImportTool }) => ({
    default: CatalogueImportTool,
  })),
);

export function CatalogueImportToolEntry(props: { tool: Tool }) {
  return (
    <Suspense fallback={<p role="status">Loading catalogue importer…</p>}>
      <CatalogueImportView {...props} />
    </Suspense>
  );
}
