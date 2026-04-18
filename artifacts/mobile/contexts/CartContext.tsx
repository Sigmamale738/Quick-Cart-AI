import AsyncStorage from "@react-native-async-storage/async-storage";
import type { Product } from "@workspace/api-client-react";
import React, { createContext, useContext, useEffect, useMemo, useState } from "react";

const CART_KEY = "ai-grocery-cart";

export type CartItem = {
  product: Product;
  quantity: number;
};

type CartContextValue = {
  items: CartItem[];
  itemCount: number;
  totalPrice: number;
  addItem: (product: Product, quantity?: number) => void;
  removeItem: (productId: number) => void;
  updateQuantity: (productId: number, quantity: number) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);

  useEffect(() => {
    AsyncStorage.getItem(CART_KEY).then((saved) => {
      if (saved) setItems(JSON.parse(saved) as CartItem[]);
    });
  }, []);

  useEffect(() => {
    AsyncStorage.setItem(CART_KEY, JSON.stringify(items));
  }, [items]);

  const value = useMemo<CartContextValue>(() => ({
    items,
    itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
    totalPrice: items.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
    addItem(product, quantity = 1) {
      setItems((current) => {
        const existing = current.find((item) => item.product.id === product.id);
        if (existing) {
          return current.map((item) => item.product.id === product.id ? { ...item, quantity: item.quantity + quantity } : item);
        }
        return [...current, { product, quantity }];
      });
    },
    removeItem(productId) {
      setItems((current) => current.filter((item) => item.product.id !== productId));
    },
    updateQuantity(productId, quantity) {
      if (quantity <= 0) {
        setItems((current) => current.filter((item) => item.product.id !== productId));
        return;
      }
      setItems((current) => current.map((item) => item.product.id === productId ? { ...item, quantity } : item));
    },
    clearCart() {
      setItems([]);
    },
  }), [items]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider");
  return context;
}
