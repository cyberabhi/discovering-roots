import { lazy, Suspense } from "react";
import type { Tool } from "sanity";

const MasterworksImportView = lazy(() =>
  import("./MasterworksImportTool").then(({ MasterworksImportTool }) => ({
    default: MasterworksImportTool,
  })),
);

export function MasterworksImportToolEntry(props: { tool: Tool }) {
  return (
    <Suspense fallback={<p role="status">Loading Masterworks importer…</p>}>
      <MasterworksImportView {...props} />
    </Suspense>
  );
}
