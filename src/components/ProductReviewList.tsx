"use client";

import { Star } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

interface Review {
  id: number;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

interface ProductReviewListProps {
  reviews: Review[] | undefined;
}

export default function ProductReviewList({ reviews }: ProductReviewListProps) {
  if (!reviews || reviews.length === 0) {
    return (
      <div className="glass rounded-xl p-8 text-center">
        <Star className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
        <p className="text-muted-foreground">Chưa có đánh giá nào. Hãy là người đầu tiên!</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {reviews.map((r) => (
        <div key={r.id} className="glass rounded-xl p-5" data-testid={`review-${r.id}`}>
          <div className="flex items-start gap-4">
            <Avatar className="h-9 w-9">
              <AvatarFallback className="bg-primary/20 text-primary text-sm">
                {r.userName?.charAt(0).toUpperCase() ?? "U"}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className="font-medium text-sm" data-testid={`text-reviewer-${r.id}`}>
                  {r.userName}
                </span>
                <div className="flex">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star 
                      key={s} 
                      className={`h-3 w-3 ${s <= r.rating ? "fill-yellow-400 text-yellow-400" : "text-muted"}`} 
                    />
                  ))}
                </div>
              </div>
              <p className="text-sm text-muted-foreground">{r.comment}</p>
              <p className="text-xs text-muted-foreground mt-2">
                {new Date(r.createdAt).toLocaleDateString("vi-VN")}
              </p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
