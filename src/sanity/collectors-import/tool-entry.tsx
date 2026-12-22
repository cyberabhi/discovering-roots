import { lazy, Suspense } from "react";
import type { Tool } from "sanity";

const CollectorsImportView = lazy(() =>
  import("./CollectorsImportTool").then(({ CollectorsImportTool }) => ({
    default: CollectorsImportTool,
  })),
);

export function CollectorsImportToolEntry(props: { tool: Tool }) {
  return (
    <Suspense fallback={<p role="status">Loading Collector&apos;s Pieces importer…</p>}>
      <CollectorsImportView {...props} />
    </Suspense>
  );
}
