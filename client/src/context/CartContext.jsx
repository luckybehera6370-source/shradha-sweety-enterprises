import { createContext, useContext, useMemo, useState } from "react";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try { return JSON.parse(localStorage.getItem("ss-cart") || "[]"); }
    catch { return []; }
  });

  const update = updater => setItems(current => {
    const next = updater(current);
    localStorage.setItem("ss-cart", JSON.stringify(next));
    return next;
  });

  const value = useMemo(() => ({
    items,
    add(product) {
      update(current => {
        const found = current.find(item => item._id === product._id);
        return found
          ? current.map(item => item._id === product._id ? { ...item, quantity: Math.min(10, item.quantity + 1) } : item)
          : [...current, { ...product, quantity: 1 }];
      });
    },
    setQuantity(id, quantity) {
      const count = Math.floor(Number(quantity));
      update(current => count < 1 ? current.filter(item => item._id !== id)
        : current.map(item => item._id === id ? { ...item, quantity: Math.min(10, count) } : item));
    },
    remove(id) { update(current => current.filter(item => item._id !== id)); },
    clear() { update(() => []); }
  }), [items]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const value = useContext(CartContext);
  if (!value) throw new Error("useCart must be used inside CartProvider.");
  return value;
}

