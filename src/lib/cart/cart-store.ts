import type { MenuItem } from "@/lib/types/database";

export interface CartLine {
  menuItemId: string;
  name: string;
  unitPrice: number;
  imageUrl: string | null;
  quantity: number;
}

const STORAGE_KEY = "sabrile-cart-v1";

/** Referência estável exigida por useSyncExternalStore no SSR. */
export const EMPTY_CART_LINES: CartLine[] = [];

type Listener = () => void;

function readStorage(): CartLine[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as CartLine[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

class CartStore {
  private lines: CartLine[] = EMPTY_CART_LINES;
  private listeners = new Set<Listener>();
  private hydrated = false;

  subscribe = (listener: Listener) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  private snapshot(): CartLine[] {
    return this.lines.length === 0 ? EMPTY_CART_LINES : this.lines;
  }

  getSnapshot = (): CartLine[] => {
    if (typeof window !== "undefined" && !this.hydrated) {
      this.hydrated = true;
      this.lines = readStorage();
    }
    return this.snapshot();
  };

  getServerSnapshot = (): CartLine[] => EMPTY_CART_LINES;

  private emit() {
    this.listeners.forEach((listener) => listener());
  }

  private persist() {
    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.lines));
    }
  }

  addItem(item: MenuItem, quantity = 1) {
    this.ensureHydrated();
    const existing = this.lines.find((l) => l.menuItemId === item.id);
    if (existing) {
      this.lines = this.lines.map((l) =>
        l.menuItemId === item.id
          ? { ...l, quantity: l.quantity + quantity }
          : l,
      );
    } else {
      this.lines = [
        ...this.lines,
        {
          menuItemId: item.id,
          name: item.name,
          unitPrice: Number(item.price),
          imageUrl: item.image_url,
          quantity,
        },
      ];
    }
    this.persist();
    this.emit();
  }

  setQuantity(menuItemId: string, quantity: number) {
    this.ensureHydrated();
    if (quantity <= 0) {
      this.lines = this.lines.filter((l) => l.menuItemId !== menuItemId);
    } else {
      this.lines = this.lines.map((l) =>
        l.menuItemId === menuItemId ? { ...l, quantity } : l,
      );
    }
    this.persist();
    this.emit();
  }

  removeItem(menuItemId: string) {
    this.ensureHydrated();
    this.lines = this.lines.filter((l) => l.menuItemId !== menuItemId);
    this.persist();
    this.emit();
  }

  clearCart() {
    this.ensureHydrated();
    this.lines = EMPTY_CART_LINES;
    this.persist();
    this.emit();
  }

  private ensureHydrated() {
    if (!this.hydrated && typeof window !== "undefined") {
      this.hydrated = true;
      this.lines = readStorage();
    }
  }
}

export const cartStore = new CartStore();