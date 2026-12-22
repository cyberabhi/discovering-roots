import fs from "node:fs";
import path from "node:path";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { COLLECTORS_SHAWLS } from "@/data/collectors";
import { CollectorsImportTool } from "./CollectorsImportTool";

const { currentUserState } = vi.hoisted(() => ({
  currentUserState: { value: null as { roles: { name: string }[]; name?: string } | null },
}));

vi.mock("sanity", () => ({
  useCurrentUser: () => currentUserState.value,
  useClient: () => ({
    fetch: vi.fn(async () => 0),
    assets: { upload: vi.fn() },
    createIfNotExists: vi.fn(),
    patch: vi.fn(),
  }),
}));

describe("CollectorsImportTool", () => {
  it("blocks viewer accounts from importing Collector's Pieces drafts", () => {
    currentUserState.value = { roles: [{ name: "viewer" }], name: "Viewer User" };
    render(
      <CollectorsImportTool
        tool={{ name: "collectors-import", title: "Collector's Import", component: () => null }}
      />,
    );
    expect(screen.getByText("Editor permission required")).toBeVisible();
  });

  it("allows editors to trigger the Collector's Pieces PDF draft and asset import", () => {
    currentUserState.value = { roles: [{ name: "editor" }], name: "Rajni" };
    render(
      <CollectorsImportTool
        tool={{ name: "collectors-import", title: "Collector's Import", component: () => null }}
      />,
    );
    expect(
      screen.getByRole("button", { name: "Import Collector's Pieces PDF & Upload Photos" }),
    ).toBeVisible();
  });

  it("references existing extracted public image files and unique slugs under collectors-pieces", () => {
    expect(COLLECTORS_SHAWLS).toHaveLength(10);
    const ids = new Set<string>();
    const slugs = new Set<string>();
    for (const item of COLLECTORS_SHAWLS) {
      expect(item.category).toBe("collectors-pieces");
      expect(ids.has(item.productId)).toBe(false);
      expect(slugs.has(item.slug)).toBe(false);
      ids.add(item.productId);
      slugs.add(item.slug);
      for (const img of [item.mainImage, ...item.gallery]) {
        const diskPath = path.resolve(process.cwd(), "public", img.src.replace(/^\//, ""));
        expect(fs.existsSync(diskPath), `Missing image asset: ${diskPath}`).toBe(true);
      }
    }
  });
});
