import React, { createContext, useContext, useEffect, useState } from 'react';
import { totalCarrito } from '../services/validacion.js';
const CartContext = createContext(null);
export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      const lista = JSON.parse(localStorage.getItem('levelup_cart') || '[]');
      if (!Array.isArray(lista)) return [];
      return lista.filter(
        (i) =>
          i &&
          typeof i.id === 'string' &&
          typeof i.name === 'string' &&
          Number.isFinite(i.price) &&
          Number.isInteger(i.stock) &&
          Number.isInteger(i.quantity) &&
          i.quantity > 0 &&
          i.quantity <= Math.min(i.stock, 1000),
      );
    } catch {
      return [];
    }
  });
  useEffect(() => {
    localStorage.setItem('levelup_cart', JSON.stringify(items));
  }, [items]);
  function add(product) {
    const item = items.find((i) => i.id === product.id);
    if ((item?.quantity || 0) >= Math.min(product.stock, 1000)) return false;
    setItems((old) =>
      item
        ? old.map((i) => (i.id === product.id ? { ...i, quantity: i.quantity + 1 } : i))
        : [
            ...old,
            {
              id: product.id,
              name: product.name,
              price: product.price,
              stock: product.stock,
              quantity: 1,
            },
          ],
    );
    return true;
  }
  function change(id, quantity) {
    setItems((old) =>
      old.map((i) =>
        i.id === id
          ? { ...i, quantity: Math.max(1, Math.min(i.stock, 1000, Math.trunc(quantity) || 1)) }
          : i,
      ),
    );
  }
  function remove(id) {
    setItems((old) => old.filter((i) => i.id !== id));
  }
  function clear() {
    setItems([]);
  }
  return (
    <CartContext.Provider value={{ items, add, change, remove, clear, total: totalCarrito(items) }}>
      {children}
    </CartContext.Provider>
  );
}
export function useCart() {
  return useContext(CartContext);
}
