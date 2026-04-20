"use client";

import { useRouter } from "next/navigation";
import { LayoutDashboard, Package, Users, ShoppingBag, TrendingUp, Clock, FileText, Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAdminGetStats, useAdminUpdateOrderStatus, getAdminGetOrdersQueryKey, getAdminGetStatsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";

const STATUS_MAP: Record<string, { label: string; className: string }> = {
  pending: { label: "Chờ xác nhận", className: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30" },
  confirmed: { label: "Đã xác nhận", className: "bg-blue-500/20 text-blue-400 border-blue-500/30" },
  shipping: { label: "Đang giao", className: "bg-orange-500/20 text-orange-400 border-orange-500/30" },
  delivered: { label: "Đã giao", className: "bg-green-500/20 text-green-400 border-green-500/30" },
  cancelled: { label: "Đã hủy", className: "bg-red-500/20 text-red-400 border-red-500/30" },
};

export default function Admin() {
  const router = useRouter();
  const { user, isAdmin } = useAuth();
  const queryClient = useQueryClient();
  const { data: stats, isLoading } = useAdminGetStats();
  const updateStatus = useAdminUpdateOrderStatus();

  if (!user || !isAdmin) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center">
        <div className="text-center glass rounded-2xl p-12">
          <LayoutDashboard className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
          <h2 className="text-xl font-semibold mb-4">Không có quyền truy cập</h2>
          <Button onClick={() => router.push("/")} data-testid="button-go-home">
            Về trang chủ
          </Button>
        </div>
      </div>
    );
  }

  const handleStatusChange = (orderId: number, status: string) => {
    updateStatus.mutate(
      { id: orderId, data: { status: status as "pending" | "confirmed" | "shipping" | "delivered" | "cancelled" } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getAdminGetOrdersQueryKey() });
          queryClient.invalidateQueries({ queryKey: getAdminGetStatsQueryKey() });
        },
      }
    );
  };

  const statCards = stats ? [
    { label: "Tổng đơn hàng", value: stats.totalOrders, icon: ShoppingBag, color: "text-blue-400" },
    { label: "Doanh thu", value: `${stats.totalRevenue.toLocaleString("vi-VN")}đ`, icon: TrendingUp, color: "text-green-400" },
    { label: "Bài viết", value: (stats as any).totalPosts ?? 0, icon: FileText, color: "text-blue-500" },
    { label: "Người dùng", value: stats.totalUsers, icon: Users, color: "text-purple-400" },
    { label: "Sản phẩm", value: stats.totalProducts, icon: Package, color: "text-orange-400" },
  ] : [];

  return (
    <div className="min-h-screen pt-32 pb-16">
      <div className="max-w-7xl mx-auto px-6">
        <div className="mt-4 mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold font-serif">Admin Dashboard</h1>
            <p className="text-muted-foreground">Quản lý cửa hàng của bạn</p>
          </div>
          <div className="flex gap-3">
            <Button onClick={() => router.push("/admin/posts")} variant="outline" className="gap-2" data-testid="button-manage-posts">
              <FileText className="h-4 w-4" />
              Quản lý Bài Viết 
            </Button>
            <Button onClick={() => router.push("/admin/products")} variant="ghost" className="gap-2" data-testid="button-manage-products">
              <Package className="h-4 w-4" />
              Quản Lí Sản phẩm
            </Button>
          </div>
        </div>

        {/* Stats */}
        {isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-10">
            {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-10">
            {statCards.map((stat) => (
              <div key={stat.label} className="glass rounded-xl p-5" data-testid={`stat-${stat.label}`}>
                <stat.icon className={`h-5 w-5 ${stat.color} mb-3`} />
                <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
                <p className="text-xs text-muted-foreground mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        )}

        {/* Recent orders */}
        <div>
          <h2 className="text-xl font-bold mb-4">Đơn hàng gần đây</h2>
          {isLoading ? (
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-16 rounded-xl" />)}
            </div>
          ) : (
            <div className="glass rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border/50">
                      <th className="text-left text-xs font-medium text-muted-foreground uppercase px-4 py-3">Đơn #</th>
                      <th className="text-left text-xs font-medium text-muted-foreground uppercase px-4 py-3">Khách hàng</th>
                      <th className="text-left text-xs font-medium text-muted-foreground uppercase px-4 py-3">Ngày</th>
                      <th className="text-left text-xs font-medium text-muted-foreground uppercase px-4 py-3">Tổng tiền</th>
                      <th className="text-left text-xs font-medium text-muted-foreground uppercase px-4 py-3">Trạng thái</th>
                      <th className="text-left text-xs font-medium text-muted-foreground uppercase px-4 py-3">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats?.recentOrders.map((order) => {
                      const status = STATUS_MAP[order.status] ?? { label: order.status, className: "" };
                      return (
                        <tr key={order.id} className="border-b border-border/30 hover:bg-muted/5" data-testid={`admin-order-${order.id}`}>
                          <td className="px-4 py-3 text-sm font-medium">#{order.id}</td>
                          <td className="px-4 py-3 text-sm text-muted-foreground">{order.userName ?? `User #${order.userId}`}</td>
                          <td className="px-4 py-3 text-sm text-muted-foreground">
                            {new Date(order.createdAt).toLocaleDateString("vi-VN")}
                          </td>
                          <td className="px-4 py-3 text-sm font-medium text-primary">
                            {order.total.toLocaleString("vi-VN")}đ
                          </td>
                          <td className="px-4 py-3">
                            <Badge className={`text-xs ${status.className}`}>{status.label}</Badge>
                          </td>
                          <td className="px-4 py-3">
                            <Select
                              value={order.status}
                              onValueChange={(v) => handleStatusChange(order.id, v)}
                            >
                              <SelectTrigger className="h-7 text-xs w-36" data-testid={`select-status-${order.id}`}>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="pending">Chờ xác nhận</SelectItem>
                                <SelectItem value="confirmed">Xác nhận</SelectItem>
                                <SelectItem value="shipping">Giao hàng</SelectItem>
                                <SelectItem value="delivered">Đã giao</SelectItem>
                                <SelectItem value="cancelled">Hủy</SelectItem>
                              </SelectContent>
                            </Select>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
