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

const cardVariants = {
  initial: { y: 0 },
  hover: { 
    y: -12,
    transition: { 
      duration: 0.6, 
      ease: [0.33, 1, 0.68, 1] as any, 
      staggerChildren: 0.05
    }
  }
};

const imageVariants = {
  initial: { scale: 1.05, y: 0 },
  hover: { 
    scale: 1.25, 
    y: -8,
    transition: { duration: 0.8, ease: "easeOut" as const }
  }
};

const contentVariants = {
  initial: { y: 0, opacity: 0.9 },
  hover: { 
    y: -5, 
    opacity: 1,
    transition: { duration: 0.6 }
  }
};

const detailVariants = {
  initial: { y: 10, opacity: 0 },
  hover: { 
    y: 0, 
    opacity: 1,
    transition: { duration: 0.5, ease: "easeOut" as const }
  }
};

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
      <Link 
        href={`/products/${product.id}`} 
        data-testid={`card-product-${product.id}`} 
        className="group block relative"
      >
      <motion.div 
        variants={cardVariants}
        initial="initial"
        whileHover="hover"
        className="relative isolate transition-all duration-700"
      >
        {/* Cinematic Backdrop Glow */}
        <div className="absolute -inset-10 bg-primary/5 rounded-[3rem] blur-[120px] opacity-0 group-hover:opacity-100 transition-opacity duration-1000 -z-10" />
        
        <div className="relative glass-modern rounded-[2.5rem] overflow-hidden group-hover:shadow-[0_40px_80px_rgba(0,0,0,0.6)] group-hover:bg-white/[0.06] transition-all duration-700">

        {/* Border Beam Animation Element */}
        <div className="border-beam rounded-[inherit]" />

        {/* Shine Sweep Effect */}
        <div className="shine-effect" />

        {/* Image Container with Pop-out effect and Spotlight */}
        <div className="relative aspect-square bg-[#050505] overflow-hidden flex items-center justify-center p-8">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(255,255,255,0.05)_0%,_transparent_70%)]" />
          <motion.img
            variants={imageVariants}
            ref={imgRef}
            src={product.imageUrl}
            alt={product.name}
            className="w-full h-full object-contain grayscale-[0.2] group-hover:grayscale-0 transition-all duration-1000 z-10"
            onError={(e) => {
              const target = e.target as HTMLImageElement;
              target.src = `https://placehold.co/400x400/1a2744/60a5fa?text=${encodeURIComponent(product.brand)}`;
            }}
            data-testid={`img-product-${product.id}`}
          />
          
          {/* Overlays */}
          {discount && <Badge className="absolute top-4 left-4 bg-white text-black font-bold px-3 py-1 text-[10px] rounded-full uppercase tracking-widest border-none">-{discount}%</Badge>}
          {product.featured && <Badge className="absolute top-4 right-4 bg-primary/20 backdrop-blur-md text-primary font-bold px-3 py-1 text-[10px] rounded-full uppercase tracking-widest border border-primary/20">Elite</Badge>}
          {product.stock === 0 && (
            <div className="absolute inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center">
              <span className="text-white/40 uppercase tracking-[0.3em] text-[10px] font-bold">Depleted</span>
            </div>
          )}
        </div>

        {/* Cinematic Info Reveal */}
        <div className="p-8">
          <motion.div variants={contentVariants} className="space-y-4">
            <div className="flex flex-col gap-1">
              <p className="text-[10px] text-white/30 uppercase tracking-[0.4em] font-medium leading-none">{product.brand}</p>
              <h3 className="font-semibold text-white/90 text-sm tracking-tight leading-snug truncate" data-testid={`text-product-name-${product.id}`}>
                {product.name}
              </h3>
            </div>

            <motion.div variants={detailVariants} className="flex items-center justify-between pt-2">
              <div className="flex flex-col">
                <span className="font-bold text-white text-base tracking-tighter" data-testid={`text-price-${product.id}`}>
                  {product.price.toLocaleString("vi-VN")}₫
                </span>
                {product.originalPrice && (
                  <span className="text-[9px] text-white/20 line-through tracking-wider">
                    {product.originalPrice.toLocaleString("vi-VN")}₫
                  </span>
                )}
              </div>
              
              <Button
                size="icon"
                variant={isSuccess ? "default" : "secondary"}
                className={`rounded-full w-12 h-12 transition-all duration-500 hover:scale-110 active:scale-90 ${isSuccess ? "bg-green-500/20 text-green-400 border border-green-500/30" : "bg-white/[0.05] hover:bg-white text-white/40 hover:text-black border border-white/5"}`}
                onClick={handleAddToCart}
                disabled={product.stock === 0 || addToCart.isPending || isSuccess}
                data-testid={`button-add-to-cart-${product.id}`}
              >
                {addToCart.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : isSuccess ? (
                  <Check className="h-5 w-5" />
                ) : (
                  <ShoppingCart className="h-5 w-5" />
                )}
              </Button>
            </motion.div>
          </motion.div>
        </div>
      </div>
      </motion.div>
      </Link>

      <AnimatePresence>
        {flyingItem && (
          <motion.div
            initial={{ 
              position: "fixed",
              top: flyingItem.y,
              left: flyingItem.x,
              width: 100,
              height: 100,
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
              rotate: 360
            }}
            transition={{ 
              duration: 1.2, 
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

