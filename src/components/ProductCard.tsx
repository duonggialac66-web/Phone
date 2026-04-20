"use client";

import Link from "next/link";
import { Star, ShoppingCart, Badge as BadgeIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAddToCart, getGetCartQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "@/hooks/use-toast";
import { Check, Loader2 } from "lucide-react";

interface Product {
  id: number;
  name: string;
  slug: string;
  price: number;
  originalPrice?: number | null;
  brand: string;
  imageUrl: string;
  stock: number;
  rating?: number | null;
  reviewCount: number;
  featured: boolean;
}

export default function ProductCard({ product }: { product: Product }) {
  const router = useRouter();
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const addToCart = useAddToCart();
  const [isSuccess, setIsSuccess] = useState(false);
  const [flyingItem, setFlyingItem] = useState<{ x: number, y: number, targetX: number, targetY: number } | null>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  const discount = product.originalPrice
    ? Math.round((1 - product.price / product.originalPrice) * 100)
    : null;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!user) {
      router.push("/login");
      return;
    }

    // Calculate coordinates for flying animation
    const imgBounds = imgRef.current?.getBoundingClientRect();
    const cartTarget = document.getElementById("cart-icon-target")?.getBoundingClientRect();

    if (imgBounds && cartTarget) {
      setFlyingItem({
        x: imgBounds.left,
        y: imgBounds.top,
        targetX: cartTarget.left + cartTarget.width / 2,
        targetY: cartTarget.top + cartTarget.height / 2,
      });
    }

    addToCart.mutate(
      { data: { productId: product.id, quantity: 1 } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
          setIsSuccess(true);
          toast({
            title: "Registry Updated",
            description: `${product.name} has been added to your bag.`
          });
          setTimeout(() => setIsSuccess(false), 2000);
        },
      }
    );
  };

  return (
    <>
      <Link href={`/products/${product.id}`} data-testid={`card-product-${product.id}`} className="group block">
      <div className="relative isolate">
        {/* Hover Glow */}
        <div className="absolute -inset-4 bg-primary/5 rounded-[2rem] blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-700 -z-10" />
        
        <div className="relative glass-light rounded-[2rem] overflow-hidden transition-all duration-700 group-hover:-translate-y-3 group-hover:bg-white/[0.04]">

        {/* Image */}
        <div className="relative aspect-square bg-muted/50 overflow-hidden">
          <img
            ref={imgRef}
            src={product.imageUrl}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            onError={(e) => {
              const target = e.target as HTMLImageElement;
              target.src = `https://placehold.co/400x400/1a2744/60a5fa?text=${encodeURIComponent(product.brand)}`;
            }}
            data-testid={`img-product-${product.id}`}
          />
          {discount && (
            <Badge className="absolute top-2 left-2 bg-destructive text-white text-xs" data-testid={`badge-discount-${product.id}`}>
              -{discount}%
            </Badge>
          )}
          {product.featured && (
            <Badge className="absolute top-2 right-2 bg-primary/90 text-white text-xs">
              Nổi bật
            </Badge>
          )}
          {product.stock === 0 && (
            <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
              <span className="text-white font-semibold text-sm">Hết hàng</span>
            </div>
          )}
        </div>

        {/* Info */}
        <div className="p-6">
          <p className="text-[10px] text-white/40 uppercase tracking-[0.2em] mb-2">{product.brand}</p>
          <h3 className="font-medium text-white/90 text-sm leading-tight mb-4 group-hover:text-white transition-colors" data-testid={`text-product-name-${product.id}`}>
            {product.name}
          </h3>

          {/* Price & Action */}
          <div className="flex items-center justify-between">
            <div className="flex flex-col">
              <span className="font-bold text-white text-lg" data-testid={`text-price-${product.id}`}>
                {product.price.toLocaleString("vi-VN")}₫
              </span>
              {product.originalPrice && (
                <span className="text-[10px] text-white/30 line-through">
                  {product.originalPrice.toLocaleString("vi-VN")}₫
                </span>
              )}
            </div>
            
            <Button
              size="icon"
              variant={isSuccess ? "default" : "secondary"}
              className={`rounded-full w-10 h-10 transition-all duration-300 ${isSuccess ? "bg-green-500 hover:bg-green-600" : "glass hover:bg-white hover:text-black"}`}
              onClick={handleAddToCart}
              disabled={product.stock === 0 || addToCart.isPending || isSuccess}
              data-testid={`button-add-to-cart-${product.id}`}
            >
              {addToCart.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : isSuccess ? (
                <Check className="h-4 w-4" />
              ) : (
                <ShoppingCart className="h-4 w-4" />
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
      </Link>

      <AnimatePresence>
        {flyingItem && (
          <motion.div
            initial={{ 
              position: "fixed",
              top: flyingItem.y,
              left: flyingItem.x,
              width: imgRef.current?.offsetWidth || 100,
              height: imgRef.current?.offsetHeight || 100,
              opacity: 0.8,
              zIndex: 9999,
              borderRadius: "1rem"
            }}
            animate={{ 
              top: flyingItem.targetY,
              left: flyingItem.targetX,
              width: 20,
              height: 20,
              opacity: 0,
              borderRadius: "100%",
            }}
            transition={{ 
              duration: 0.8, 
              ease: [0.16, 1, 0.3, 1] 
            }}
            onAnimationComplete={() => setFlyingItem(null)}
            className="flying-ghost-glow overflow-hidden pointer-events-none"
          >
            <img src={product.imageUrl} className="w-full h-full object-cover" alt="" />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

