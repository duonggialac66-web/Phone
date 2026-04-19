"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Save, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

interface AboutConfig {
  mission: string;
  phone: string;
  address: string;
  email: string;
}

const defaultAbout: AboutConfig = {
  mission: "PhoneStore ra đời với sứ mệnh mang đến cho khách hàng những thiết bị công nghệ đỉnh cao, chất lượng hoàn hảo cùng dịch vụ hậu mãi vượt trội.",
  phone: "0356.416.826",
  address: "Số 123 Đường Công Nghệ, Quận 1, TP. HCM",
  email: "support@phonestore.vn"
};

export default function AdminSettings() {
  const { user, isAdmin } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [form, setForm] = useState<AboutConfig>(defaultAbout);

  const { data: config, isLoading } = useQuery({
    queryKey: ["app_settings", "about_page"],
    queryFn: async () => {
      const res = await fetch("/api/settings?key=about_page");
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch settings");
      const data = await res.json();
      return data.value as AboutConfig;
    }
  });

  useEffect(() => {
    if (config) {
      setForm(config);
    }
  }, [config]);

  const saveMutation = useMutation({
    mutationFn: async (data: AboutConfig) => {
      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: "about_page", value: data })
      });
      if (!res.ok) throw new Error("Failed to save settings");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["app_settings", "about_page"] });
      toast({ title: "Đã lưu cài đặt!" });
    },
    onError: () => {
      toast({ title: "Lỗi kết nối khi lưu", variant: "destructive" });
    }
  });

  if (!user || !isAdmin) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center">
        <div className="text-center glass rounded-2xl p-12">
          <Settings className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
          <h2 className="text-xl font-semibold mb-4">Không có quyền truy cập</h2>
          <Button onClick={() => router.push("/")}>Về trang chủ</Button>
        </div>
      </div>
    );
  }

  const handleSave = () => {
    saveMutation.mutate(form);
  };

  return (
    <div className="min-h-screen pt-20 pb-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mt-4 mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold font-serif">Cài đặt chung</h1>
            <p className="text-muted-foreground">Tùy chỉnh thông tin hệ thống và trang cửa hàng</p>
          </div>
          <Button onClick={() => router.push("/admin")} variant="outline">
            Dashboard
          </Button>
        </div>

        <div className="glass rounded-xl p-6 lg:p-8 space-y-8 relative">
          {isLoading && (
            <div className="absolute inset-0 bg-background/50 z-10 flex items-center justify-center backdrop-blur-sm rounded-xl">
              <div className="animate-spin rounded-full h-8 w-8 border-4 border-primary border-t-transparent" />
            </div>
          )}

          <div>
            <h2 className="text-xl font-semibold mb-4">Thông tin trang "Về chúng tôi"</h2>
            <div className="grid gap-6">
              <div>
                <Label>Lời giới thiệu sứ mệnh</Label>
                <Textarea 
                  value={form.mission}
                  onChange={e => setForm({...form, mission: e.target.value})}
                  className="mt-2 text-base min-h-[100px]"
                />
                <p className="text-xs text-muted-foreground mt-1">Xuất hiện ngay đầu trang Giới thiệu.</p>
              </div>
              
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <Label>Hotline / Zalo liên hệ</Label>
                  <Input 
                    value={form.phone}
                    onChange={e => setForm({...form, phone: e.target.value})}
                    className="mt-2 text-base"
                  />
                </div>
                <div>
                  <Label>Email hỗ trợ</Label>
                  <Input 
                    value={form.email}
                    onChange={e => setForm({...form, email: e.target.value})}
                    className="mt-2 text-base"
                  />
                </div>
                <div className="md:col-span-2">
                  <Label>Địa chỉ cửa hàng</Label>
                  <Input 
                    value={form.address}
                    onChange={e => setForm({...form, address: e.target.value})}
                    className="mt-2 text-base"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end border-t border-border/50 pt-6 mt-8">
            <Button onClick={handleSave} disabled={saveMutation.isPending} size="lg" className="gap-2">
              <Save className="w-5 h-5" />
              {saveMutation.isPending ? "Đang lưu..." : "Lưu thay đổi"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
