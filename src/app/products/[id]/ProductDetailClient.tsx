"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ShoppingCart, ChevronRight, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import ProductCard from "@/components/ProductCard";
import ProductReviewForm from "@/components/ProductReviewForm";
import ProductReviewList from "@/components/ProductReviewList";
import ProductImageGallery from "@/components/ProductImageGallery";
import ProductSchema from "@/components/ProductSchema";
import {
  useGetProduct,
  useGetProductReviews,
  useGetFeaturedProducts,
  useAddToCart,
  getGetCartQueryKey,
  getGetProductQueryKey,
  getGetProductReviewsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { Star } from "lucide-react";

interface ProductDetailClientProps {
  id: number;
}

export default function ProductDetailClient({ id }: ProductDetailClientProps) {
  const router = useRouter();
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: product, isLoading } = useGetProduct(id, {
    query: { enabled: id > 0, queryKey: getGetProductQueryKey(id) },
  });
  const { data: reviews } = useGetProductReviews(id, {
    query: { enabled: id > 0, queryKey: getGetProductReviewsQueryKey(id) },
  });
  const { data: featured } = useGetFeaturedProducts();

  const addToCart = useAddToCart();
  const [quantity, setQuantity] = useState(1);

  const handleAddToCart = () => {
    if (!user) {
      router.push("/login");
      return;
    }
    addToCart.mutate(
      { data: { productId: id, quantity } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
          toast({ title: "Đã thêm vào giỏ hàng", description: `${product?.name} x${quantity}` });
        },
      }
    );
  };

  const avgRating = reviews?.length
    ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length
    : null;

  if (isLoading) return null; // Loading state handled by skeleton in parent or suspense

  if (!product) {
    return (
      <div className="min-h-screen pt-32 flex items-center justify-center">
        <div className="text-center">
          <Package className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
          <h2 className="text-xl font-semibold">Sản phẩm không tồn tại</h2>
          <Button onClick={() => router.push("/products")} className="mt-4">Quay lại</Button>
        </div>
      </div>
    );
  }

  const discount = product.originalPrice
    ? Math.round((1 - product.price / product.originalPrice) * 100)
    : null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32">
      {/* Structured Data for SEO */}
      <ProductSchema 
        id={product.id}
        name={product.name}
        description={product.description || ""}
        brand={product.brand}
        price={product.price}
        imageUrl={product.imageUrl}
        availability={product.stock > 0 ? "InStock" : "OutOfStock"}
        ratingValue={avgRating}
        reviewCount={reviews?.length}
      />

      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-muted-foreground mb-8 mt-4" aria-label="Breadcrumb">
        <button onClick={() => router.push("/")} className="hover:text-foreground">Trang chủ</button>
        <ChevronRight className="h-3 w-3" />
        <button onClick={() => router.push("/products")} className="hover:text-foreground">Sản phẩm</button>
        <ChevronRight className="h-3 w-3" />
        <span className="text-foreground truncate">{product.name}</span>
      </nav>

      <div className="grid lg:grid-cols-2 gap-12">
        <ProductImageGallery 
          mainImage={product.imageUrl}
          images={product.images || []}
          brand={product.brand}
          name={product.name}
        />

        {/* Info */}
        <section>
          <div className="flex items-center gap-2 mb-2">
            <Badge variant="secondary">{product.brand}</Badge>
            {product.featured && <Badge className="bg-primary/20 text-primary border-primary/30">Nổi bật</Badge>}
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold mb-4">{product.name}</h1>

          {/* Rating Summary */}
          {avgRating !== null && (
            <div className="flex items-center gap-2 mb-4">
              <div className="flex">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star key={s} className={`h-4 w-4 ${s <= Math.round(avgRating) ? "fill-yellow-400 text-yellow-400" : "text-muted"}`} />
                ))}
              </div>
              <span className="text-sm font-medium">{avgRating.toFixed(1)}</span>
              <span className="text-sm text-muted-foreground">({reviews?.length} đánh giá)</span>
            </div>
          )}

          {/* Price */}
          <div className="flex items-baseline gap-3 mb-6">
            <span className="text-3xl font-bold text-primary">
              {product.price.toLocaleString("vi-VN")}đ
            </span>
            {product.originalPrice && (
              <span className="text-lg text-muted-foreground line-through">
                {product.originalPrice.toLocaleString("vi-VN")}đ
              </span>
            )}
            {discount && (
              <Badge className="bg-destructive/20 text-destructive border-destructive/30">-{discount}%</Badge>
            )}
          </div>

          <div className="flex items-center gap-2 mb-6">
            <div className={`w-2 h-2 rounded-full ${product.stock > 0 ? "bg-green-400" : "bg-destructive"}`} />
            <span className={`text-sm ${product.stock > 0 ? "text-green-400" : "text-destructive"}`}>
              {product.stock > 0 ? `Còn ${product.stock} sản phẩm` : "Hết hàng"}
            </span>
          </div>

          <div className="flex gap-3 mb-6">
            <div className="flex items-center gap-2 glass rounded-lg px-3 py-2">
              <button
                type="button"
                onClick={() => setQuantity(prev => Math.max(1, prev - 1))}
                className="text-muted-foreground hover:text-white w-8 h-8 flex items-center justify-center rounded-md hover:bg-white/10 transition-colors"
                disabled={quantity <= 1}
              >-</button>
              <span className="w-8 text-center font-bold text-sm">{quantity}</span>
              <button
                type="button"
                onClick={() => {
                  if (quantity < Number(product.stock)) setQuantity(prev => prev + 1);
                  else toast({ title: "Số lượng tối đa", variant: "destructive", description: `Hiện tại chỉ còn ${product.stock} sản phẩm.` });
                }}
                className="text-muted-foreground hover:text-white w-8 h-8 flex items-center justify-center rounded-md hover:bg-white/10 transition-colors"
                disabled={quantity >= Number(product.stock)}
              >+</button>
            </div>
            <Button size="lg" className="flex-1 glow-blue-sm gap-2" disabled={product.stock === 0 || addToCart.isPending} onClick={handleAddToCart}>
              <ShoppingCart className="h-4 w-4" />
              {product.stock === 0 ? "Hết hàng" : "Thêm vào giỏ hàng"}
            </Button>
          </div>

          {/* Static Info Cards */}
          <div className="glass rounded-xl p-4 mb-6 flex flex-col gap-2">
            <h3 className="font-semibold text-sm">Liên hệ xem máy trực tiếp</h3>
            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
               <span>📞 Hotline / Zalo:</span>
               <a href="tel:0356416826" className="font-bold text-primary hover:underline">0356.416.826</a>
            </div>
          </div>

          <div className="glass rounded-xl p-4 mb-4">
            <p className="text-sm text-muted-foreground leading-relaxed">{product.description}</p>
          </div>

          {product.specs && (
            <Accordion type="single" collapsible>
              <AccordionItem value="specs">
                <AccordionTrigger className="text-sm font-medium">Thông số kỹ thuật</AccordionTrigger>
                <AccordionContent>
                  <div className="text-sm text-muted-foreground whitespace-pre-line leading-relaxed">{product.specs}</div>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          )}
        </section>
      </div>

      <section className="mt-16">
        <h2 className="text-2xl font-bold font-serif mb-6">Đánh giá sản phẩm ({reviews?.length ?? 0})</h2>
        <ProductReviewForm productId={product.id} />
        <ProductReviewList reviews={reviews} />
      </section>

      {featured && featured.length > 0 && (
        <section className="mt-16">
          <h2 className="text-2xl font-bold font-serif mb-6">Sản phẩm liên quan</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
            {featured.filter((p) => p.id !== id).slice(0, 4).map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}
    </div>
  );
}
