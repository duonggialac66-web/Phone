"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShoppingCart, Trash2, Plus, Minus, Package } from "lucide-react";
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
import CartItemRow from "@/components/CartItemRow";

export default function Cart() {
  const router = useRouter();
  const { user } = useAuth();
  const { cart, isLoading } = useCart();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [loadingItems, setLoadingItems] = useState<Set<number>>(new Set());
  const [isClearing, setIsClearing] = useState(false);

  const updateItem = useUpdateCartItem();
  const removeItem = useRemoveFromCart();
  const clearCart = useClearCart();
  const createOrder = useCreateOrder();

  if (!user) {
    return (
      <div className="min-h-screen pt-32 flex items-center justify-center">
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
      <div className="min-h-screen pt-32 max-w-4xl mx-auto px-4 py-8">
        <Skeleton className="h-8 w-32 mb-6" />
        {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-24 rounded-xl mb-3" />)}
      </div>
    );
  }

  const handleUpdateQty = (productId: number, newQuantity: number) => {
    if (newQuantity < 1) {
      handleRemove(productId);
      return;
    }
    setLoadingItems(prev => new Set(prev).add(productId));
    updateItem.mutate(
      { productId, data: { quantity: newQuantity } },
      { 
        onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() }),
        onSettled: () => setLoadingItems(prev => {
          const next = new Set(prev);
          next.delete(productId);
          return next;
        }),
        onError: (err: any) => {
          toast({
            title: "Không thể cập nhật số lượng",
            description: err?.response?.data?.message || "Đã có lỗi xảy ra. Có thể sản phẩm đã đạt giới hạn kho.",
            variant: "destructive"
          });
        }
      }
    );
  };

  const handleRemove = (productId: number) => {
    setLoadingItems(prev => new Set(prev).add(productId));
    removeItem.mutate(
      { productId },
      { 
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
          toast({ title: "Đã xóa sản phẩm khỏi giỏ hàng" });
        },
        onSettled: () => setLoadingItems(prev => {
          const next = new Set(prev);
          next.delete(productId);
          return next;
        })
      }
    );
  };

  const handleCheckout = () => {
    if (!address.trim()) {
      toast({ title: "Thiếu thông tin", description: "Vui lòng nhập địa chỉ nhận hàng", variant: "destructive" });
      return;
    }
    
    const phoneRegex = /(84|0[3|5|7|8|9])+([0-9]{8})\b/;
    if (!phoneRegex.test(phone.replace(/\s/g, ""))) {
      toast({ title: "Số điện thoại không hợp lệ", description: "Vui lòng nhập số điện thoại Việt Nam hợp lệ", variant: "destructive" });
      return;
    }

    createOrder.mutate(
      { data: { shippingAddress: address, phone } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetOrdersQueryKey() });
          setCheckoutOpen(false);
          toast({ 
            title: "Đơn hàng đã được khởi tạo thành công", 
            description: "Mã hóa hoàn tất. Bạn sẽ sớm nhận được liên hệ xác nhận." 
          });
          router.push("/orders");
        },
        onError: (error: any) => {
          toast({ 
            title: "Lỗi giao thức đơn hàng", 
            description: error?.response?.data?.message || "Không thể khởi tạo đơn hàng. Vui lòng thử lại sau.",
            variant: "destructive" 
          });
        }
      }
    );
  };


  const isEmpty = !cart || cart.items.length === 0;

  return (
    <div className="min-h-screen pt-32 pb-16 bg-background">
      <div className="max-w-4xl mx-auto px-6">
        <div className="mb-12">
          <h1 className="text-4xl font-bold font-serif tracking-tight uppercase" data-testid="heading-cart">Giỏ hàng.</h1>
          <p className="text-white/40 text-sm mt-2 font-light">Kiểm tra lại lựa chọn của bạn trước khi chốt đơn.</p>
        </div>

        {isEmpty ? (
          <div className="text-center py-24 glass rounded-[3rem] border-white/5">
            <ShoppingCart className="h-16 w-16 text-white/10 mx-auto mb-8" />
            <h2 className="text-2xl font-medium mb-2 tracking-tight text-white/90">Giỏ hàng của bạn đang trống.</h2>
            <p className="text-white/30 text-sm font-light mb-10">Hãy chọn một kiệt tác để bắt đầu bộ sưu tập của bạn.</p>
            <Button 
              onClick={() => router.push("/products")} 
              className="rounded-full px-10 h-14 bg-white text-black hover:bg-white/90 transition-all font-medium" 
              data-testid="button-go-shopping"
            >
              Khám phá ngay
            </Button>
          </div>
        ) : (
          <div className="space-y-12">
            {/* Cart items */}
            <div className="space-y-6">
              {cart?.items.map((item) => (
                <CartItemRow
                  key={item.productId}
                  item={item}
                  isLoading={loadingItems.has(item.productId)}
                  onUpdateQty={handleUpdateQty}
                  onRemove={handleRemove}
                />
              ))}

              <button
                className={`text-white/20 hover:text-white transition-all text-[9px] uppercase tracking-[0.3em] font-medium flex items-center gap-2 mt-4 ml-6 ${isClearing ? "animate-pulse pointer-events-none" : ""}`}
                onClick={() => {
                  setIsClearing(true);
                  clearCart.mutate(undefined, {
                    onSuccess: () => {
                      queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
                      toast({ title: "Giỏ hàng đã được dọn sạch" });
                    },
                    onSettled: () => setIsClearing(false)
                  });
                }}
                data-testid="button-clear-cart"
              >
                {isClearing ? "Purging system..." : "Clear Bag protocol"}
              </button>
            </div>

            {/* Order summary */}
            <div className="pt-12 border-t border-white/5">
              <div className="glass-light rounded-[3.5rem] p-12 lg:p-14 max-w-2xl mx-auto border-white/10 overflow-hidden isolate shadow-2xl relative">
                <div className="ambient-glow -top-20 -right-20 w-64 h-64 bg-primary/20" />
                
                <h3 className="text-[11px] uppercase tracking-[0.5em] font-bold text-white/60 mb-14">Tóm tắt đơn hàng</h3>
                <div className="space-y-8 mb-14">
                  <div className="flex justify-between text-sm font-light">
                    <span className="text-white/40">Số lượng sản phẩm</span>
                    <span className="text-white/80 font-medium">{cart?.itemCount} units</span>
                  </div>
                  <div className="flex justify-between text-sm font-light">
                    <span className="text-white/40">Dịch vụ vận chuyển</span>
                    <span className="text-primary font-bold uppercase text-[10px] tracking-widest">Miễn phí</span>
                  </div>
                  <div className="pt-10 border-t border-white/10 flex flex-col md:flex-row md:items-end justify-between gap-4">
                    <div className="flex flex-col gap-2">
                      <span className="text-white/40 text-[10px] uppercase tracking-widest leading-none">Tổng cộng thanh toán</span>
                      <span className="text-5xl font-extrabold text-white tracking-tighter block" data-testid="text-cart-total">
                        {cart?.total.toLocaleString("vi-VN")}₫
                      </span>
                    </div>
                    <Button
                      className="h-20 px-12 rounded-full bg-white text-black hover:bg-white/90 font-bold uppercase tracking-widest text-[12px] transition-all active:scale-95 shadow-xl shadow-primary/10"
                      onClick={() => setCheckoutOpen(true)}
                      data-testid="button-checkout"
                    >
                      Tiến hành đặt hàng
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Checkout dialog */}
      <Dialog open={checkoutOpen} onOpenChange={setCheckoutOpen}>
        <DialogContent className="max-w-md !bg-[#050505] border-white/10 rounded-[3rem] p-12 overflow-hidden isolate">
          <div className="ambient-glow -top-20 -left-20 w-64 h-64 bg-primary/5" />
          
          <DialogHeader>
            <DialogTitle className="text-3xl font-bold font-serif tracking-tighter uppercase gradient-text">Checkout.</DialogTitle>
            <p className="text-white/30 text-xs font-light mt-2">Secure terminal for order finalization.</p>
          </DialogHeader>
          
          <div className="space-y-8 mt-10">
            <div className="space-y-3">
              <Label htmlFor="address" className="text-[10px] uppercase tracking-[0.3em] text-white/40 ml-1">Shipping Matrix</Label>
              <Textarea
                id="address"
                placeholder="Designate receiving coordinates..."
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="bg-white/[0.03] border-white/10 rounded-2xl h-24 focus:ring-1 focus:ring-white/20 font-light text-sm p-4"
                data-testid="input-shipping-address"
              />
            </div>
            <div className="space-y-3">
              <Label htmlFor="phone" className="text-[10px] uppercase tracking-[0.3em] text-white/40 ml-1">Comms Number</Label>
              <Input
                id="phone"
                placeholder="+84 000 000 000"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="bg-white/[0.03] border-white/10 rounded-2xl h-14 focus:ring-1 focus:ring-white/20 font-light px-4"
                data-testid="input-phone"
              />
            </div>
            
            <div className="pt-6">
              <Button
                className="w-full h-16 rounded-full bg-white text-black hover:bg-white/90 font-bold uppercase tracking-widest text-[11px] transition-all"
                onClick={handleCheckout}
                disabled={createOrder.isPending}
                data-testid="button-confirm-order"
              >
                {createOrder.isPending ? "Transmitting..." : "Initialize Order Protocol"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

    </div>
  );
}
