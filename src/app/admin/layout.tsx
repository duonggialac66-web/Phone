"use client";

import { useEffect, useRef } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useAdminGetStats, getAdminGetStatsQueryKey } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { isAdmin } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: stats } = useAdminGetStats();
  
  const lastOrderIdRef = useRef<number | null>(null);

  // Poll for new orders
  useEffect(() => {
    if (!isAdmin) return;
    
    const interval = setInterval(() => {
      queryClient.invalidateQueries({ queryKey: getAdminGetStatsQueryKey() });
    }, 15000);
    
    return () => clearInterval(interval);
  }, [isAdmin, queryClient]);

  // Check and notify
  useEffect(() => {
    if (stats?.recentOrders && stats.recentOrders.length > 0) {
      // Assuming recentOrders are sorted descending by ID or createdAt
      const latestOrder = stats.recentOrders[0];
      
      if (lastOrderIdRef.current === null) {
        lastOrderIdRef.current = latestOrder.id; // Initialize
      } else if (latestOrder.id > lastOrderIdRef.current) {
        toast({
          title: "🎉 Có đơn đặt hàng mới!",
          description: `Đơn hàng #${latestOrder.id} - Tổng tiền: ${latestOrder.total.toLocaleString("vi-VN")}đ`,
          duration: 10000,
        });
        lastOrderIdRef.current = latestOrder.id;
      }
    }
  }, [stats?.recentOrders, toast]);

  return <>{children}</>;
}
