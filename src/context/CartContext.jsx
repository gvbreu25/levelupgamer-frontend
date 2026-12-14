import React, { createContext, useContext, useEffect, useState } from 'react';
import { totalCarrito } from '../services/validacion.js';
const CartContext = createContext(null);
export function CartProvider({ children }) {
    const [items, setItems] = useState(() => { try {
        return JSON.parse(localStorage.getItem('levelup_cart') || '[]');
    }
    catch {
        return [];
    } });
    useEffect(() => { localStorage.setItem('levelup_cart', JSON.stringify(items)); }, [items]);
    function add(product) {
        const item = items.find(i => i.id === product.id);
        if ((item?.quantity || 0) >= product.stock)
            return false;
        setItems(old => item ? old.map(i => i.id === product.id ? { ...i, quantity: i.quantity + 1 } : i) : [...old, { id: product.id, name: product.name, price: product.price, stock: product.stock, quantity: 1 }]);
        return true;
    }
    function change(id, quantity) { setItems(old => old.map(i => i.id === id ? { ...i, quantity: Math.max(1, Math.min(i.stock, quantity || 1)) } : i)); }
    function remove(id) { setItems(old => old.filter(i => i.id !== id)); }
    function clear() { setItems([]); }
    return <CartContext.Provider value={{ items, add, change, remove, clear, total: totalCarrito(items) }}>{children}</CartContext.Provider>;
}
export function useCart() { return useContext(CartContext); }
