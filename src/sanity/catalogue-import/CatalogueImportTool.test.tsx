import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { CatalogueImportTool } from "./CatalogueImportTool";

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

describe("CatalogueImportTool", () => {
  it("blocks viewer accounts from importing drafts", () => {
    currentUserState.value = { roles: [{ name: "viewer" }], name: "Viewer User" };
    render(
      <CatalogueImportTool
        tool={{ name: "catalogue-import", title: "Catalogue Draft Import", component: () => null }}
      />,
    );
    expect(screen.getByText("Editor permission required")).toBeVisible();
  });

  it("allows editors to trigger the PDF draft and asset import", () => {
    currentUserState.value = { roles: [{ name: "editor" }], name: "Rajni" };
    render(
      <CatalogueImportTool
        tool={{ name: "catalogue-import", title: "Catalogue Draft Import", component: () => null }}
      />,
    );
    expect(screen.getByRole("button", { name: "Import PDF Drafts & Upload Photos" })).toBeVisible();
  });
});
