"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { Package, Eye, EyeOff } from "lucide-react";
import { FaGoogle } from "react-icons/fa";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getGetMeQueryKey, getGetCartQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

export default function Login() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [isPending, setIsPending] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsPending(true);
    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    if (result?.ok) {
      queryClient.invalidateQueries({ queryKey: getGetMeQueryKey() });
      queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
      toast({ title: "Đăng nhập thành công!" });
      router.push("/");
    } else {
      toast({ title: "Sai email hoặc mật khẩu", variant: "destructive" });
    }
    setIsPending(false);
  };

  return (
    <div className="min-h-screen flex">
      {/* Left - decorative */}
      <div className="hidden lg:flex flex-1 relative overflow-hidden bg-gradient-to-br from-primary/20 via-background to-purple-900/20">
        <div className="absolute inset-0 flex flex-col items-center justify-center p-12 text-center">
          <div className="w-20 h-20 rounded-2xl bg-primary/20 border border-primary/30 flex items-center justify-center mb-6 glow-blue">
            <Package className="h-10 w-10 text-primary" />
          </div>
          <h2 className="text-3xl font-bold font-serif gradient-text mb-4">PhoneStore</h2>
          <p className="text-muted-foreground text-lg max-w-xs leading-relaxed">
            Cửa hàng điện thoại chính hãng hàng đầu Việt Nam
          </p>
          <div className="mt-12 space-y-4">
            {["100% Chính hãng", "Bảo hành 12-24 tháng", "Giao hàng toàn quốc", "Kiểm tra 30 ngày"].map((f) => (
              <div key={f} className="flex items-center gap-3 glass rounded-lg px-4 py-2 text-sm">
                <div className="w-2 h-2 rounded-full bg-green-400" />
                {f}
              </div>
            ))}
          </div>
        </div>
        {/* Background blur orbs */}
        <div className="absolute top-1/4 right-1/4 w-64 h-64 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 left-1/4 w-48 h-48 bg-purple-600/10 rounded-full blur-3xl" />
      </div>

      {/* Right - form */}
      <div className="flex-1 flex items-center justify-center p-8 bg-background">
        <div className="w-full max-w-md">
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <Package className="h-4 w-4 text-white" />
            </div>
            <span className="font-bold gradient-text font-serif">PhoneStore</span>
          </div>

          <h1 className="text-2xl font-bold mb-2">Chào mừng trở lại</h1>
          <p className="text-muted-foreground mb-8">Đăng nhập để tiếp tục mua sắm</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="ban@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="mt-1"
                data-testid="input-email"
              />
            </div>
            <div>
              <Label htmlFor="password">Mật khẩu</Label>
              <div className="relative mt-1">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  data-testid="input-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  data-testid="button-toggle-password"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              className="w-full glow-blue-sm"
              disabled={isPending}
              data-testid="button-submit-login"
            >
              {isPending ? "Đang đăng nhập..." : "Đăng nhập"}
            </Button>
          </form>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border/50"></div>
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-2 text-muted-foreground">Hoặc</span>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            className="w-full gap-2"
            onClick={() => signIn("google", { callbackUrl: "/" })}
          >
            <FaGoogle className="h-4 w-4 text-red-500" />
            Đăng nhập bằng Google
          </Button>

          <p className="text-center text-sm text-muted-foreground mt-6">
            Chưa có tài khoản?{" "}
            <Link href="/register" className="text-primary hover:underline font-medium">
              Đăng ký ngay
            </Link>
          </p>

          {/* Demo credentials */}
          <div className="mt-8 glass rounded-xl p-4 text-xs text-muted-foreground">
            <p className="font-medium text-foreground mb-2">Demo tài khoản:</p>
            <p>Admin: admin@phonestore.vn / admin123</p>
            <p>User: user@phonestore.vn / user123</p>
          </div>
        </div>
      </div>
    </div>
  );
}
