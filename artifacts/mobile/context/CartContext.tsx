import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export interface CartItem {
  id: string;
  productId: string;
  variantId: string;
  name: string;
  variantName: string;
  pricePaise: number;
  mrpPaise: number;
  imageUrl: string;
  qty: number;
  stockQty: number;
  gstRate: number;
}

interface CartContextType {
  items: CartItem[];
  addItem: (item: Omit<CartItem, "id"> & { id?: string }) => void;
  removeItem: (itemId: string) => void;
  updateQty: (itemId: string, qty: number) => void;
  clearCart: () => void;
  totalItems: number;
  subtotalPaise: number;
  gstPaise: number;
  totalPaise: number;
  getItemByVariant: (variantId: string) => CartItem | undefined;
}

const CartContext = createContext<CartContextType | null>(null);
const STORAGE_KEY = "vitale_cart_v1";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((raw) => {
      if (raw) {
        try {
          setItems(JSON.parse(raw));
        } catch {}
      }
    });
  }, []);

  const persist = (newItems: CartItem[]) => {
    setItems(newItems);
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newItems));
  };

  const addItem = useCallback(
    (item: Omit<CartItem, "id"> & { id?: string }) => {
      setItems((prev) => {
        const existing = prev.find((i) => i.variantId === item.variantId);
        let updated: CartItem[];
        if (existing) {
          updated = prev.map((i) =>
            i.variantId === item.variantId
              ? { ...i, qty: Math.min(i.qty + (item.qty ?? 1), i.stockQty) }
              : i,
          );
        } else {
          const newItem: CartItem = {
            ...item,
            id: item.id ?? `ci-${Date.now()}`,
            qty: item.qty ?? 1,
          };
          updated = [...prev, newItem];
        }
        AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        return updated;
      });
    },
    [],
  );

  const removeItem = useCallback((itemId: string) => {
    setItems((prev) => {
      const updated = prev.filter((i) => i.id !== itemId);
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const updateQty = useCallback((itemId: string, qty: number) => {
    setItems((prev) => {
      let updated: CartItem[];
      if (qty <= 0) {
        updated = prev.filter((i) => i.id !== itemId);
      } else {
        updated = prev.map((i) =>
          i.id === itemId ? { ...i, qty: Math.min(qty, i.stockQty) } : i,
        );
      }
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const clearCart = useCallback(() => {
    persist([]);
  }, []);

  const getItemByVariant = useCallback(
    (variantId: string) => items.find((i) => i.variantId === variantId),
    [items],
  );

  const subtotalPaise = items.reduce((s, i) => s + i.pricePaise * i.qty, 0);
  const gstPaise = items.reduce(
    (s, i) => s + Math.round(i.pricePaise * i.qty * (i.gstRate / 100)),
    0,
  );
  const totalPaise = subtotalPaise + gstPaise;
  const totalItems = items.reduce((s, i) => s + i.qty, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        removeItem,
        updateQty,
        clearCart,
        totalItems,
        subtotalPaise,
        gstPaise,
        totalPaise,
        getItemByVariant,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
