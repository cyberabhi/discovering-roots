import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export const BAG_STORAGE_KEY = "discovering-roots:bag:v1";

export interface BagItem {
  productId: string;
  slug: string;
  title: string;
  subtitle: string;
  priceInr: number;
  dimensions: string;
  imageSrc: string;
  imageAlt: string;
}

export interface AddToBagResult {
  added: boolean;
  reason?: "already_in_bag";
}

interface BagContextValue {
  items: BagItem[];
  count: number;
  subtotalInr: number;
  hydrated: boolean;
  hasItem: (productId: string) => boolean;
  addItem: (item: BagItem) => AddToBagResult;
  removeItem: (productId: string) => void;
  clearBag: () => void;
}

const BagContext = createContext<BagContextValue | null>(null);

function parseStoredBag(raw: string | null): BagItem[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    const seen = new Set<string>();
    const valid: BagItem[] = [];
    for (const entry of parsed) {
      if (
        entry &&
        typeof entry === "object" &&
        typeof (entry as BagItem).productId === "string" &&
        typeof (entry as BagItem).slug === "string" &&
        typeof (entry as BagItem).title === "string" &&
        typeof (entry as BagItem).priceInr === "number" &&
        !seen.has((entry as BagItem).productId)
      ) {
        seen.add((entry as BagItem).productId);
        valid.push(entry as BagItem);
      }
    }
    return valid;
  } catch {
    return [];
  }
}

export function BagProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<BagItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      setItems(parseStoredBag(window.localStorage.getItem(BAG_STORAGE_KEY)));
    } catch {
      setItems([]);
    } finally {
      setHydrated(true);
    }
  }, []);

  const persist = useCallback((next: BagItem[]) => {
    try {
      window.localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota or private-mode failures cleanly.
    }
  }, []);

  const hasItem = useCallback(
    (productId: string) => items.some((item) => item.productId === productId),
    [items],
  );

  const addItem = useCallback(
    (item: BagItem): AddToBagResult => {
      if (items.some((existing) => existing.productId === item.productId)) {
        return { added: false, reason: "already_in_bag" };
      }
      const next = [...items, item];
      setItems(next);
      persist(next);
      return { added: true };
    },
    [items, persist],
  );

  const removeItem = useCallback(
    (productId: string) => {
      const next = items.filter((item) => item.productId !== productId);
      setItems(next);
      persist(next);
    },
    [items, persist],
  );

  const clearBag = useCallback(() => {
    setItems([]);
    persist([]);
  }, [persist]);

  const subtotalInr = useMemo(() => items.reduce((sum, item) => sum + item.priceInr, 0), [items]);

  const value = useMemo<BagContextValue>(
    () => ({
      items,
      count: items.length,
      subtotalInr,
      hydrated,
      hasItem,
      addItem,
      removeItem,
      clearBag,
    }),
    [items, subtotalInr, hydrated, hasItem, addItem, removeItem, clearBag],
  );

  return <BagContext.Provider value={value}>{children}</BagContext.Provider>;
}

const FALLBACK_BAG: BagContextValue = {
  items: [],
  count: 0,
  subtotalInr: 0,
  hydrated: false,
  hasItem: () => false,
  addItem: () => ({ added: false }),
  removeItem: () => {},
  clearBag: () => {},
};

export function useBag(): BagContextValue {
  return useContext(BagContext) ?? FALLBACK_BAG;
}
