"use client";

import { Minus, Plus, Trash2 } from "lucide-react";

interface CartItem {
  productId: number;
  productName: string;
  productImage: string;
  price: number;
  quantity: number;
  subtotal: number;
}

interface CartItemRowProps {
  item: CartItem;
  isLoading: boolean;
  onUpdateQty: (productId: number, newQuantity: number) => void;
  onRemove: (productId: number) => void;
}

export default function CartItemRow({ item, isLoading, onUpdateQty, onRemove }: CartItemRowProps) {
  return (
    <div
      className={`glass-light rounded-[2rem] p-6 flex gap-6 items-center group hover:bg-white/[0.04] transition-all duration-700 ${isLoading ? "opacity-50 pointer-events-none grayscale" : ""}`}
      data-testid={`cart-item-${item.productId}`}
    >
      <div className="w-24 h-24 bg-white/[0.03] rounded-2xl overflow-hidden flex-shrink-0 relative">
        <img
          src={item.productImage}
          alt={item.productName}
          className="w-full h-full object-contain group-hover:scale-110 transition-all duration-700 p-2"
          onError={(e) => {
            const t = e.target as HTMLImageElement;
            t.src = `https://placehold.co/80x80/1a2744/60a5fa?text=Phone`;
          }}
        />
      </div>
      
      <div className="flex-1 min-w-0">
        <h3 className="font-medium text-white/90 group-hover:text-white transition-colors truncate" data-testid={`text-cart-item-name-${item.productId}`}>
          {item.productName}
        </h3>
        <p className="text-white/40 text-[11px] font-bold mt-1 tracking-tighter" data-testid={`text-cart-item-price-${item.productId}`}>
          {item.price.toLocaleString("vi-VN")}₫
        </p>
        
        <div className="flex items-center gap-4 mt-4">
          <div className="flex items-center gap-1 bg-white/[0.02] rounded-full p-1 border border-white/5">
            <button
              onClick={() => onUpdateQty(item.productId, item.quantity - 1)}
              className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-white/10 text-white/40 hover:text-white transition-all"
              data-testid={`button-decrease-${item.productId}`}
            >
              <Minus className="h-3 w-3" />
            </button>
            <span className="w-8 text-center font-bold text-xs" data-testid={`text-qty-${item.productId}`}>
              {item.quantity}
            </span>
            <button
              onClick={() => onUpdateQty(item.productId, item.quantity + 1)}
              className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-white/10 text-white/40 hover:text-white transition-all"
              data-testid={`button-increase-${item.productId}`}
            >
              <Plus className="h-3 w-3" />
            </button>
          </div>
        </div>
      </div>

      <div className="flex flex-col items-end gap-3 flex-shrink-0">
        <p className="font-bold text-lg text-white" data-testid={`text-subtotal-${item.productId}`}>
          {item.subtotal.toLocaleString("vi-VN")}₫
        </p>
        <button
          onClick={() => onRemove(item.productId)}
          className="w-8 h-8 rounded-full flex items-center justify-center text-white/20 hover:text-destructive hover:bg-destructive/10 transition-all"
          data-testid="button-remove"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
