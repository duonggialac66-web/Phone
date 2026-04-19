"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Star, ShoppingCart, ArrowLeft, Package, ChevronRight, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import ProductCard from "@/components/ProductCard";
import {
  useGetProduct,
  useGetProductReviews,
  useGetFeaturedProducts,
  useAddToCart,
  useCreateReview,
  getGetCartQueryKey,
  getGetProductQueryKey,
  getGetProductReviewsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

export default function ProductDetail() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const idStr = Array.isArray(params.id) ? params.id[0] : params.id;
  const id = parseInt(idStr ?? "0", 10);

  const { data: product, isLoading } = useGetProduct(id, {
    query: { enabled: id > 0, queryKey: getGetProductQueryKey(id) },
  });
  const { data: reviews } = useGetProductReviews(id, {
    query: { enabled: id > 0, queryKey: getGetProductReviewsQueryKey(id) },
  });
  const { data: featured } = useGetFeaturedProducts();

  const addToCart = useAddToCart();
  const createReview = useCreateReview();

  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");

  const images = product ? [product.imageUrl, ...(product.images ?? [])].filter(Boolean).slice(0, 5) : [];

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

  const handleSubmitReview = () => {
    if (!user) {
      router.push("/login");
      return;
    }
    if (!reviewComment.trim()) return;

    createReview.mutate(
      { id, data: { rating: reviewRating, comment: reviewComment } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetProductReviewsQueryKey(id) });
          setReviewComment("");
          setReviewRating(5);
          toast({ title: "Cảm ơn bạn đã đánh giá!" });
        },
      }
    );
  };

  const avgRating = reviews?.length
    ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length
    : null;

  if (isLoading) {
    return (
      <div className="min-h-screen pt-20 pb-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 mt-8">
          <Skeleton className="aspect-square rounded-2xl" />
          <div className="space-y-4">
            <Skeleton className="h-6 w-24" />
            <Skeleton className="h-8 w-full" />
            <Skeleton className="h-8 w-32" />
            <Skeleton className="h-32 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center">
        <div className="text-center">
          <Package className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
          <h2 className="text-xl font-semibold">Sản phẩm không tồn tại</h2>
          <Button onClick={() => router.push("/products")} className="mt-4">
            Quay lại
          </Button>
        </div>
      </div>
    );
  }

  const discount = product.originalPrice
    ? Math.round((1 - product.price / product.originalPrice) * 100)
    : null;

  return (
    <div className="min-h-screen pt-20 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-8 mt-4">
          <button onClick={() => router.push("/")} className="hover:text-foreground">Trang chủ</button>
          <ChevronRight className="h-3 w-3" />
          <button onClick={() => router.push("/products")} className="hover:text-foreground">Sản phẩm</button>
          <ChevronRight className="h-3 w-3" />
          <span className="text-foreground truncate">{product.name}</span>
        </div>

        <div className="grid lg:grid-cols-2 gap-12">
          {/* Images */}
          <div>
            <div className="glass rounded-2xl overflow-hidden aspect-square mb-4" data-testid="img-product-main">
              <img
                src={images[selectedImage] ?? product.imageUrl}
                alt={product.name}
                className="w-full h-full object-cover"
                onError={(e) => {
                  const t = e.target as HTMLImageElement;
                  t.src = `https://placehold.co/600x600/1a2744/60a5fa?text=${encodeURIComponent(product.brand)}`;
                }}
              />
            </div>
            {images.length > 1 && (
              <div className="grid grid-cols-5 gap-2">
                {images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setSelectedImage(i)}
                    className={`glass rounded-lg overflow-hidden aspect-square border-2 transition-all ${selectedImage === i ? "border-primary" : "border-transparent hover:border-border"}`}
                    data-testid={`button-image-${i}`}
                  >
                    <img
                      src={img}
                      alt=""
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        const t = e.target as HTMLImageElement;
                        t.src = `https://placehold.co/100x100/1a2744/60a5fa?text=${i + 1}`;
                      }}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="secondary">{product.brand}</Badge>
              {product.featured && <Badge className="bg-primary/20 text-primary border-primary/30">Nổi bật</Badge>}
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold mb-4" data-testid="text-product-name">{product.name}</h1>

            {/* Rating */}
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
              <span className="text-3xl font-bold text-primary" data-testid="text-price">
                {product.price.toLocaleString("vi-VN")}đ
              </span>
              {product.originalPrice && (
                <span className="text-lg text-muted-foreground line-through">
                  {product.originalPrice.toLocaleString("vi-VN")}đ
                </span>
              )}
              {discount && (
                <Badge className="bg-destructive/20 text-destructive border-destructive/30">
                  -{discount}%
                </Badge>
              )}
            </div>

            {/* Stock */}
            <div className="flex items-center gap-2 mb-6">
              <div className={`w-2 h-2 rounded-full ${product.stock > 0 ? "bg-green-400" : "bg-destructive"}`} />
              <span className={`text-sm ${product.stock > 0 ? "text-green-400" : "text-destructive"}`} data-testid="text-stock">
                {product.stock > 0 ? `Còn ${product.stock} sản phẩm` : "Hết hàng"}
              </span>
            </div>

            {/* Quantity + Add to cart */}
            <div className="flex gap-3 mb-6">
              <div className="flex items-center gap-2 glass rounded-lg px-3 py-2">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="text-muted-foreground hover:text-foreground w-6 text-center"
                  data-testid="button-qty-minus"
                >
                  -
                </button>
                <span className="w-8 text-center font-medium" data-testid="text-quantity">{quantity}</span>
                <button
                  onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                  className="text-muted-foreground hover:text-foreground w-6 text-center"
                  data-testid="button-qty-plus"
                >
                  +
                </button>
              </div>
              <Button
                size="lg"
                className="flex-1 glow-blue-sm gap-2"
                disabled={product.stock === 0 || addToCart.isPending}
                onClick={handleAddToCart}
                data-testid="button-add-to-cart"
              >
                <ShoppingCart className="h-4 w-4" />
                {product.stock === 0 ? "Hết hàng" : "Thêm vào giỏ hàng"}
              </Button>
            </div>

            {/* Contact / View device */}
            <div className="glass rounded-xl p-4 mb-6 flex flex-col gap-2">
              <h3 className="font-semibold text-sm">Liên hệ xem máy trực tiếp</h3>
              <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                 <span>📞 Hotline / Zalo:</span>
                 <a href="tel:0356416826" className="font-bold text-primary hover:underline">0356.416.826</a>
              </div>
              <div className="flex items-center gap-3">
                 <Button variant="outline" size="sm" className="flex-1" onClick={() => window.open('https://zalo.me/0356416826', '_blank')}>
                   Chat Zalo
                 </Button>
                 <Button variant="outline" size="sm" className="flex-1" onClick={() => window.location.href = 'tel:0356416826'}>
                   Gọi điện thoại
                 </Button>
              </div>
            </div>

            {/* Description */}
            <div className="glass rounded-xl p-4 mb-4">
              <p className="text-sm text-muted-foreground leading-relaxed">{product.description}</p>
            </div>

            {/* Specs */}
            {product.specs && (
              <Accordion type="single" collapsible>
                <AccordionItem value="specs">
                  <AccordionTrigger className="text-sm font-medium">Thông số kỹ thuật</AccordionTrigger>
                  <AccordionContent>
                    <div className="text-sm text-muted-foreground whitespace-pre-line leading-relaxed">
                      {product.specs}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            )}
          </div>
        </div>

        {/* Reviews */}
        <div className="mt-16">
          <h2 className="text-2xl font-bold font-serif mb-6">Đánh giá sản phẩm ({reviews?.length ?? 0})</h2>

          {/* Write review */}
          {user && (
            <div className="glass rounded-xl p-6 mb-8">
              <h3 className="font-semibold mb-4">Viết đánh giá</h3>
              <div className="flex items-center gap-2 mb-4">
                {[1, 2, 3, 4, 5].map((s) => (
                  <button key={s} onClick={() => setReviewRating(s)} data-testid={`button-star-${s}`}>
                    <Star className={`h-6 w-6 transition-colors ${s <= reviewRating ? "fill-yellow-400 text-yellow-400" : "text-muted hover:text-yellow-300"}`} />
                  </button>
                ))}
              </div>
              <Textarea
                placeholder="Chia sẻ trải nghiệm của bạn..."
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                className="mb-3"
                data-testid="input-review-comment"
              />
              <Button
                size="sm"
                onClick={handleSubmitReview}
                disabled={createReview.isPending || !reviewComment.trim()}
                data-testid="button-submit-review"
              >
                <Send className="h-3 w-3 mr-2" />
                Gửi đánh giá
              </Button>
            </div>
          )}

          {/* Reviews list */}
          <div className="space-y-4">
            {reviews?.length === 0 && (
              <div className="glass rounded-xl p-8 text-center">
                <Star className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
                <p className="text-muted-foreground">Chưa có đánh giá nào. Hãy là người đầu tiên!</p>
              </div>
            )}
            {reviews?.map((r) => (
              <div key={r.id} className="glass rounded-xl p-5" data-testid={`review-${r.id}`}>
                <div className="flex items-start gap-4">
                  <Avatar className="h-9 w-9">
                    <AvatarFallback className="bg-primary/20 text-primary text-sm">
                      {r.userName?.charAt(0).toUpperCase() ?? "U"}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium text-sm" data-testid={`text-reviewer-${r.id}`}>{r.userName}</span>
                      <div className="flex">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star key={s} className={`h-3 w-3 ${s <= r.rating ? "fill-yellow-400 text-yellow-400" : "text-muted"}`} />
                        ))}
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground">{r.comment}</p>
                    <p className="text-xs text-muted-foreground mt-2">{new Date(r.createdAt).toLocaleDateString("vi-VN")}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Related products */}
        {featured && featured.length > 0 && (
          <div className="mt-16">
            <h2 className="text-2xl font-bold font-serif mb-6">Sản phẩm liên quan</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
              {featured.filter((p) => p.id !== id).slice(0, 4).map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
