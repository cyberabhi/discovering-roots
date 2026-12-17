import { useState, type MouseEvent } from "react";
import { Link } from "@tanstack/react-router";
import { Menu, ShoppingBag, X } from "lucide-react";
import { useBag } from "@/lib/bag";

const navItems = [
  { label: "The Story", href: "#story" },
  { label: "The Origin", href: "#origin" },
  { label: "The Craft", href: "#craft" },
  { label: "The Artisans", href: "#artisans" },
  { label: "Collection", href: "#authenticity" },
  { label: "Support", href: "#support" },
];

interface SiteHeaderProps {
  brandName?: string;
  navigation?: { label: string; href: string }[];
  previewMode?: boolean;
  /** Prefix `#section` links with `/` when rendered on secondary routes. */
  homePrefix?: string;
}

export function SiteHeader({
  brandName = "Discovering Roots",
  navigation = navItems,
  previewMode = false,
  homePrefix = "",
}: SiteHeaderProps) {
  const [open, setOpen] = useState(false);
  const { count } = useBag();

  const resolveHref = (href: string) =>
    href.startsWith("#") && homePrefix ? `${homePrefix}${href}` : href;

  const handleSectionClick = (event: MouseEvent<HTMLAnchorElement>, href: string) => {
    setOpen(false);
    if (homePrefix || !href.startsWith("#") || typeof window === "undefined") return;
    const targetId = href.slice(1);
    const target = targetId ? document.getElementById(targetId) : null;
    if (!target) return;
    event.preventDefault();
    const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ?? false;
    target.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
    if (window.location.hash) {
      window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}`);
    }
  };

  return (
    <>
      {previewMode && (
        <div
          role="group"
          aria-label="Draft preview controls"
          className="fixed inset-x-0 top-0 z-[60] flex h-10 items-center justify-center gap-3 whitespace-nowrap bg-slate px-4 text-center text-xs text-paper"
        >
          <span>Draft preview</span>
          <a
            href="/api/preview/disable"
            className="font-semibold underline underline-offset-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            Return to published site
          </a>
        </div>
      )}
      <header
        className={`fixed inset-x-0 z-50 border-b border-border bg-paper/90 backdrop-blur-sm ${previewMode ? "top-10" : "top-0"}`}
      >
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-5 md:px-10">
          <Link to="/" className="font-display text-xl tracking-wide">
            {brandName}
          </Link>
          <nav aria-label="Primary" className="hidden lg:flex lg:items-center lg:gap-7">
            <ul className="flex items-center gap-7">
              {navigation.map((n) => (
                <li key={n.href}>
                  <a
                    href={resolveHref(n.href)}
                    onClick={(event) => handleSectionClick(event, n.href)}
                    className="eyebrow !text-foreground/80 transition-colors hover:!text-foreground"
                  >
                    {n.label}
                  </a>
                </li>
              ))}
            </ul>
            <Link
              to="/bag"
              aria-label={`Shopping bag${count > 0 ? `, ${count} piece${count === 1 ? "" : "s"}` : ""}`}
              className="inline-flex items-center gap-2 border border-border px-3 py-1.5 eyebrow !text-foreground transition-colors hover:border-foreground"
            >
              <ShoppingBag size={13} aria-hidden />
              <span>Bag{count > 0 ? ` (${count})` : ""}</span>
            </Link>
          </nav>

          <div className="flex items-center gap-2 lg:hidden">
            <Link
              to="/bag"
              aria-label={`Shopping bag${count > 0 ? `, ${count} piece${count === 1 ? "" : "s"}` : ""}`}
              className="inline-flex items-center gap-1.5 border border-border px-2.5 py-1.5 text-xs text-foreground"
            >
              <ShoppingBag size={14} aria-hidden />
              <span>{count}</span>
            </Link>
            <button
              className="p-2"
              aria-expanded={open}
              aria-controls="mobile-nav"
              aria-label={open ? "Close menu" : "Open menu"}
              onClick={() => setOpen((o) => !o)}
            >
              {open ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
        {open && (
          <nav
            id="mobile-nav"
            aria-label="Mobile"
            className="border-t border-border bg-paper lg:hidden"
          >
            <ul className="flex flex-col px-5 py-4">
              {navigation.map((n) => (
                <li key={n.href}>
                  <a
                    href={resolveHref(n.href)}
                    onClick={(event) => handleSectionClick(event, n.href)}
                    className="block py-3 font-display text-2xl"
                  >
                    {n.label}
                  </a>
                </li>
              ))}
              <li>
                <Link
                  to="/bag"
                  onClick={() => setOpen(false)}
                  className="block py-3 font-display text-2xl"
                >
                  Shopping Bag{count > 0 ? ` (${count})` : ""}
                </Link>
              </li>
            </ul>
          </nav>
        )}
      </header>
    </>
  );
}
