import { createContext, useContext, useState } from 'react';

export const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem('autoverse_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [compareIds, setCompareIds] = useState(() => {
    try {
      const saved = localStorage.getItem('autoverse_compare');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const saveCart = (next) => {
    setCart(next);
    localStorage.setItem('autoverse_cart', JSON.stringify(next));
  };

  const addToCart = (item) => {
    const existing = cart.find((c) => c.id === item.id);
    if (existing) {
      saveCart(cart.map((c) => (c.id === item.id ? { ...c, qty: c.qty + 1 } : c)));
    } else {
      saveCart([...cart, { ...item, qty: 1 }]);
    }
  };

  const removeFromCart = (id) => {
    saveCart(cart.filter((c) => c.id !== id));
  };

  const updateQty = (id, delta) => {
    saveCart(
      cart
        .map((c) => (c.id === id ? { ...c, qty: Math.max(0, c.qty + delta) } : c))
        .filter((c) => c.qty > 0)
    );
  };

  const clearCart = () => saveCart([]);

  const toggleCompare = (carId) => {
    setCompareIds((prev) => {
      let next;
      if (prev.includes(carId)) {
        next = prev.filter((id) => id !== carId);
      } else {
        next = prev.length >= 3 ? [...prev.slice(1), carId] : [...prev, carId];
      }
      localStorage.setItem('autoverse_compare', JSON.stringify(next));
      return next;
    });
  };

  const totalItems = cart.reduce((sum, i) => sum + i.qty, 0);
  const totalPrice = cart.reduce((sum, i) => sum + i.price * i.qty, 0);

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        removeFromCart,
        updateQty,
        clearCart,
        totalItems,
        totalPrice,
        compareIds,
        toggleCompare
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
