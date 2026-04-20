"use client";

import { useState } from "react";
import { Star, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useCreateReview, getGetProductReviewsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

interface ProductReviewFormProps {
  productId: number;
}

export default function ProductReviewForm({ productId }: ProductReviewFormProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const createReview = useCreateReview();

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  const handleSubmit = () => {
    if (!user) return;
    if (!comment.trim()) return;

    createReview.mutate(
      { id: productId, data: { rating, comment } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetProductReviewsQueryKey(productId) });
          setComment("");
          setRating(5);
          toast({ 
            title: "Cảm ơn bạn đã đánh giá!", 
            description: "Đánh giá của bạn đã được ghi nhận." 
          });
        },
        onError: (error: any) => {
          toast({ 
            title: "Lỗi gửi đánh giá", 
            variant: "destructive",
            description: error?.response?.data?.message || "Đã có lỗi xảy ra, vui lòng thử lại sau." 
          });
        }
      }
    );
  };

  if (!user) return null;

  return (
    <div className="glass rounded-2xl p-8 mb-12 relative overflow-hidden group/review">
      <div className="absolute top-0 right-0 p-8 opacity-5 group-hover/review:opacity-10 transition-opacity">
        <Star className="h-24 w-24" />
      </div>
      <h3 className="text-lg font-bold mb-1">Chia sẻ cảm nhận của bạn</h3>
      <p className="text-xs text-white/40 mb-6 italic">
        Đang đánh giá với tài khoản: <span className="text-primary/60 not-italic font-medium">{user.email}</span>
      </p>
      
      <div className="flex items-center gap-3 mb-6">
        {[1, 2, 3, 4, 5].map((s) => (
          <button key={s} onClick={() => setRating(s)} data-testid={`button-star-${s}`}>
            <Star className={`h-6 w-6 transition-colors ${s <= rating ? "fill-yellow-400 text-yellow-400" : "text-muted hover:text-yellow-300"}`} />
          </button>
        ))}
      </div>
      <Textarea
        placeholder="Chia sẻ trải nghiệm của bạn..."
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        className="mb-3"
        data-testid="input-review-comment"
      />
      <Button
        size="sm"
        onClick={handleSubmit}
        disabled={createReview.isPending || !comment.trim()}
        data-testid="button-submit-review"
      >
        <Send className="h-3 w-3 mr-2" />
        {createReview.isPending ? "Đang gửi..." : "Gửi đánh giá"}
      </Button>
    </div>
  );
}
