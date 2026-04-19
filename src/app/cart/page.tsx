"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShoppingCart, Trash2, Plus, Minus, ArrowRight, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  useUpdateCartItem,
  useRemoveFromCart,
  useClearCart,
  useCreateOrder,
  getGetCartQueryKey,
  getGetOrdersQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useCart } from "@/contexts/CartContext";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

export default function Cart() {
  const router = useRouter();
  const { user } = useAuth();
  const { cart, isLoading } = useCart();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");

  const updateItem = useUpdateCartItem();
  const removeItem = useRemoveFromCart();
  const clearCart = useClearCart();
  const createOrder = useCreateOrder();

  if (!user) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center">
        <div className="text-center glass rounded-2xl p-12 max-w-sm">
          <ShoppingCart className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
          <h2 className="text-xl font-semibold mb-2">Giỏ hàng</h2>
          <p className="text-muted-foreground mb-6">Đăng nhập để xem giỏ hàng của bạn</p>
          <Button onClick={() => router.push("/login")} data-testid="button-login-cart">
            Đăng nhập
          </Button>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen pt-20 max-w-4xl mx-auto px-4 py-8">
        <Skeleton className="h-8 w-32 mb-6" />
        {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-24 rounded-xl mb-3" />)}
      </div>
    );
  }

  const handleUpdateQty = (productId: number, quantity: number) => {
    updateItem.mutate(
      { productId, data: { quantity } },
      { onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() }) }
    );
  };

  const handleRemove = (productId: number) => {
    removeItem.mutate(
      { productId },
      { onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() }) }
    );
  };

  const handleCheckout = () => {
    if (!address.trim() || !phone.trim()) {
      toast({ title: "Vui lòng nhập địa chỉ và số điện thoại", variant: "destructive" });
      return;
    }
    createOrder.mutate(
      { data: { shippingAddress: address, phone } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetOrdersQueryKey() });
          setCheckoutOpen(false);
          toast({ title: "Đặt hàng thành công!", description: "Đơn hàng của bạn đang được xử lý." });
          router.push("/orders");
        },
      }
    );
  };

  const isEmpty = !cart || cart.items.length === 0;

  return (
    <div className="min-h-screen pt-20 pb-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold font-serif mb-8 mt-4" data-testid="heading-cart">
          Giỏ hàng ({cart?.itemCount ?? 0} sản phẩm)
        </h1>

        {isEmpty ? (
          <div className="text-center glass rounded-2xl p-16">
            <ShoppingCart className="h-20 w-20 text-muted-foreground mx-auto mb-6" />
            <h2 className="text-xl font-semibold mb-2">Giỏ hàng trống</h2>
            <p className="text-muted-foreground mb-6">Thêm sản phẩm vào giỏ hàng để đặt mua</p>
            <Button onClick={() => router.push("/products")} className="gap-2" data-testid="button-go-shopping">
              Mua sắm ngay <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        ) : (
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Cart items */}
            <div className="lg:col-span-2 space-y-3">
              {cart?.items.map((item) => (
                <div
                  key={item.productId}
                  className="glass rounded-xl p-4 flex gap-4 items-center"
                  data-testid={`cart-item-${item.productId}`}
                >
                  <img
                    src={item.productImage}
                    alt={item.productName}
                    className="w-20 h-20 object-cover rounded-lg flex-shrink-0"
                    onError={(e) => {
                      const t = e.target as HTMLImageElement;
                      t.src = `https://placehold.co/80x80/1a2744/60a5fa?text=Phone`;
                    }}
                  />
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-sm truncate" data-testid={`text-cart-item-name-${item.productId}`}>
                      {item.productName}
                    </h3>
                    <p className="text-primary font-semibold mt-1" data-testid={`text-cart-item-price-${item.productId}`}>
                      {item.price.toLocaleString("vi-VN")}đ
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      <button
                        onClick={() => handleUpdateQty(item.productId, item.quantity - 1)}
                        className="w-7 h-7 glass rounded-lg flex items-center justify-center hover:bg-muted/50 transition-colors"
                        data-testid={`button-decrease-${item.productId}`}
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="w-8 text-center font-medium text-sm" data-testid={`text-qty-${item.productId}`}>
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => handleUpdateQty(item.productId, item.quantity + 1)}
                        className="w-7 h-7 glass rounded-lg flex items-center justify-center hover:bg-muted/50 transition-colors"
                        data-testid={`button-increase-${item.productId}`}
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2 flex-shrink-0">
                    <p className="font-bold text-sm" data-testid={`text-subtotal-${item.productId}`}>
                      {item.subtotal.toLocaleString("vi-VN")}đ
                    </p>
                    <button
                      onClick={() => handleRemove(item.productId)}
                      className="text-muted-foreground hover:text-destructive transition-colors"
                      data-testid={`button-remove-${item.productId}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}

              <Button
                variant="outline"
                size="sm"
                className="text-destructive hover:text-destructive"
                onClick={() => {
                  clearCart.mutate(undefined, {
                    onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() }),
                  });
                }}
                data-testid="button-clear-cart"
              >
                <Trash2 className="h-3 w-3 mr-2" />
                Xóa giỏ hàng
              </Button>
            </div>

            {/* Order summary */}
            <div>
              <div className="glass rounded-xl p-6 sticky top-24">
                <h3 className="font-semibold mb-4">Tóm tắt đơn hàng</h3>
                <div className="space-y-3 mb-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Tạm tính ({cart?.itemCount} sp)</span>
                    <span>{cart?.total.toLocaleString("vi-VN")}đ</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Phí ship</span>
                    <span className="text-green-400">Miễn phí</span>
                  </div>
                  <div className="border-t border-border/50 pt-3 flex justify-between font-bold">
                    <span>Tổng cộng</span>
                    <span className="text-primary" data-testid="text-cart-total">
                      {cart?.total.toLocaleString("vi-VN")}đ
                    </span>
                  </div>
                </div>
                <Button
                  className="w-full gap-2 glow-blue-sm"
                  onClick={() => setCheckoutOpen(true)}
                  data-testid="button-checkout"
                >
                  Đặt hàng <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Checkout dialog */}
      <Dialog open={checkoutOpen} onOpenChange={setCheckoutOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Thông tin giao hàng</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            <div>
              <Label htmlFor="address">Địa chỉ giao hàng</Label>
              <Textarea
                id="address"
                placeholder="Số nhà, đường, quận, thành phố..."
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="mt-1"
                data-testid="input-shipping-address"
              />
            </div>
            <div>
              <Label htmlFor="phone">Số điện thoại</Label>
              <Input
                id="phone"
                placeholder="0912345678"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="mt-1"
                data-testid="input-phone"
              />
            </div>
            <div className="glass rounded-lg p-4">
              <div className="flex justify-between font-bold">
                <span>Tổng thanh toán</span>
                <span className="text-primary">{cart?.total.toLocaleString("vi-VN")}đ</span>
              </div>
            </div>
            <Button
              className="w-full glow-blue-sm"
              onClick={handleCheckout}
              disabled={createOrder.isPending}
              data-testid="button-confirm-order"
            >
              {createOrder.isPending ? "Đang xử lý..." : "Xác nhận đặt hàng"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
