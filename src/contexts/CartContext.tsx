"use client";

import { createContext, useContext, ReactNode } from "react";
import { useGetCart, Cart } from "@workspace/api-client-react";
import { useAuth } from "./AuthContext";

interface CartContextType {
  cart: Cart | null;
  isLoading: boolean;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const { data: cart, isLoading } = useGetCart({
    // @ts-ignore
    query: {
      enabled: !!user,
    },
  });

  return (
    <CartContext.Provider
      value={{
        cart: cart || null,
        isLoading,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
