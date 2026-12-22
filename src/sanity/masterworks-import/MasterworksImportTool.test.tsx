import fs from "node:fs";
import path from "node:path";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { MASTERWORKS_SHAWLS } from "@/data/masterworks";
import { MasterworksImportTool } from "./MasterworksImportTool";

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

describe("MasterworksImportTool", () => {
  it("blocks viewer accounts from importing Masterworks drafts", () => {
    currentUserState.value = { roles: [{ name: "viewer" }], name: "Viewer User" };
    render(
      <MasterworksImportTool
        tool={{ name: "masterworks-import", title: "Masterworks Import", component: () => null }}
      />,
    );
    expect(screen.getByText("Editor permission required")).toBeVisible();
  });

  it("allows editors to trigger the Masterworks PDF draft and asset import", () => {
    currentUserState.value = { roles: [{ name: "editor" }], name: "Rajni" };
    render(
      <MasterworksImportTool
        tool={{ name: "masterworks-import", title: "Masterworks Import", component: () => null }}
      />,
    );
    expect(
      screen.getByRole("button", { name: "Import Masterworks PDFs & Upload Photos" }),
    ).toBeVisible();
  });

  it("references existing extracted public image files and unique slugs under masterworks", () => {
    expect(MASTERWORKS_SHAWLS).toHaveLength(24);
    const ids = new Set<string>();
    const slugs = new Set<string>();
    for (const item of MASTERWORKS_SHAWLS) {
      expect(item.category).toBe("masterworks");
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
