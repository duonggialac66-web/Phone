"use client";

import { useRouter } from "next/navigation";
import { Package, ChevronDown, ChevronUp } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useState } from "react";
import { useGetOrders } from "@workspace/api-client-react";
import { useAuth } from "@/contexts/AuthContext";

const STATUS_MAP: Record<string, { label: string; className: string }> = {
  pending: { label: "Chờ xác nhận", className: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30" },
  confirmed: { label: "Đã xác nhận", className: "bg-blue-500/20 text-blue-400 border-blue-500/30" },
  shipping: { label: "Đang giao", className: "bg-orange-500/20 text-orange-400 border-orange-500/30" },
  delivered: { label: "Đã giao", className: "bg-green-500/20 text-green-400 border-green-500/30" },
  cancelled: { label: "Đã hủy", className: "bg-red-500/20 text-red-400 border-red-500/30" },
};

export default function Orders() {
  const router = useRouter();
  const { user } = useAuth();
  const { data: orders, isLoading } = useGetOrders();
  const [expanded, setExpanded] = useState<number | null>(null);

  if (!user) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center">
        <div className="text-center glass rounded-2xl p-12">
          <Package className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
          <h2 className="text-xl font-semibold mb-4">Đăng nhập để xem đơn hàng</h2>
          <Button onClick={() => router.push("/login")} data-testid="button-login-orders">
            Đăng nhập
          </Button>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen pt-20 max-w-3xl mx-auto px-4 py-8">
        <Skeleton className="h-8 w-40 mb-6" />
        {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-32 rounded-xl mb-3" />)}
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-20 pb-16">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold font-serif mb-8 mt-4">Đơn hàng của tôi</h1>

        {orders?.length === 0 ? (
          <div className="text-center glass rounded-2xl p-16">
            <Package className="h-20 w-20 text-muted-foreground mx-auto mb-6" />
            <h2 className="text-xl font-semibold mb-2">Chưa có đơn hàng</h2>
            <p className="text-muted-foreground mb-6">Bạn chưa đặt đơn hàng nào</p>
            <Button onClick={() => router.push("/products")} data-testid="button-start-shopping">
              Bắt đầu mua sắm
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {orders?.map((order) => {
              const status = STATUS_MAP[order.status] ?? { label: order.status, className: "" };
              const isOpen = expanded === order.id;

              return (
                <div key={order.id} className="glass rounded-xl overflow-hidden" data-testid={`order-${order.id}`}>
                  <div
                    className="p-5 flex items-center gap-4 cursor-pointer hover:bg-muted/10"
                    onClick={() => setExpanded(isOpen ? null : order.id)}
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-1">
                        <span className="font-semibold text-sm" data-testid={`text-order-id-${order.id}`}>
                          Đơn #{order.id}
                        </span>
                        <Badge className={`text-xs ${status.className}`} data-testid={`badge-status-${order.id}`}>
                          {status.label}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {new Date(order.createdAt).toLocaleDateString("vi-VN")} &bull;{" "}
                        {order.items.length} sản phẩm
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-primary" data-testid={`text-order-total-${order.id}`}>
                        {order.total.toLocaleString("vi-VN")}đ
                      </p>
                    </div>
                    {isOpen ? <ChevronUp className="h-4 w-4 text-muted-foreground flex-shrink-0" /> : <ChevronDown className="h-4 w-4 text-muted-foreground flex-shrink-0" />}
                  </div>

                  {isOpen && (
                    <div className="border-t border-border/50 p-5 bg-muted/5">
                      <div className="space-y-3 mb-4">
                        {order.items.map((item: { productId: number; productName: string; productImage: string; price: number; quantity: number; subtotal: number }, i: number) => (
                          <div key={i} className="flex gap-3 items-center">
                            <img
                              src={item.productImage}
                              alt={item.productName}
                              className="w-14 h-14 object-cover rounded-lg"
                              onError={(e) => { (e.target as HTMLImageElement).src = "https://placehold.co/56x56/1a2744/60a5fa?text=P"; }}
                            />
                            <div className="flex-1">
                              <p className="text-sm font-medium">{item.productName}</p>
                              <p className="text-xs text-muted-foreground">
                                {item.price.toLocaleString("vi-VN")}đ x {item.quantity}
                              </p>
                            </div>
                            <p className="text-sm font-bold">{item.subtotal.toLocaleString("vi-VN")}đ</p>
                          </div>
                        ))}
                      </div>
                      <div className="border-t border-border/50 pt-3 text-sm text-muted-foreground space-y-1">
                        <p>Địa chỉ: {order.shippingAddress}</p>
                        <p>SĐT: {order.phone}</p>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
