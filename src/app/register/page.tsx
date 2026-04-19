"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Package } from "lucide-react";
import { FaGoogle } from "react-icons/fa";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getGetMeQueryKey } from "@workspace/api-client-react";
import { signIn } from "next-auth/react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

export default function Register() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [isPending, setIsPending] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsPending(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Đăng ký thất bại");
      }

      // Automatically sign in
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (result?.ok) {
        queryClient.invalidateQueries({ queryKey: getGetMeQueryKey() });
        toast({ title: "Đăng ký thành công! Chào mừng bạn đến với PhoneStore." });
        router.push("/");
      } else {
        router.push("/login");
      }
    } catch (err: any) {
      toast({ 
        title: "Đăng ký thất bại", 
        description: err.message || "Vui lòng thử lại", 
        variant: "destructive" 
      });
    } finally {
      setIsPending(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left */}
      <div className="hidden lg:flex flex-1 relative overflow-hidden bg-gradient-to-br from-purple-900/20 via-background to-primary/20">
        <div className="absolute inset-0 flex flex-col items-center justify-center p-12 text-center">
          <div className="w-20 h-20 rounded-2xl bg-primary/20 border border-primary/30 flex items-center justify-center mb-6 glow-blue">
            <Package className="h-10 w-10 text-primary" />
          </div>
          <h2 className="text-3xl font-bold font-serif gradient-text mb-4">Tham gia PhoneStore</h2>
          <p className="text-muted-foreground text-lg max-w-xs leading-relaxed">
            Mở tài khoản để trải nghiệm mua sắm tuyệt vời nhất
          </p>
          <div className="mt-12 space-y-3 text-sm">
            {["Lịch sử đơn hàng", "Theo dõi giao hàng", "Ưu đãi thành viên", "Hỗ trợ ưu tiên"].map((f) => (
              <div key={f} className="flex items-center gap-3 glass rounded-lg px-4 py-2">
                <div className="w-2 h-2 rounded-full bg-primary" />
                {f}
              </div>
            ))}
          </div>
        </div>
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-purple-600/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-48 h-48 bg-primary/10 rounded-full blur-3xl" />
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

          <h1 className="text-2xl font-bold mb-2">Tạo tài khoản</h1>
          <p className="text-muted-foreground mb-8">Đăng ký để bắt đầu mua sắm</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="name">Họ và tên</Label>
              <Input
                id="name"
                placeholder="Nguyễn Văn A"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="mt-1"
                data-testid="input-name"
              />
            </div>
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
              <Input
                id="password"
                type="password"
                placeholder="Tối thiểu 6 ký tự"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                className="mt-1"
                data-testid="input-password"
              />
            </div>

            <Button
              type="submit"
              className="w-full glow-blue-sm"
              disabled={isPending}
              data-testid="button-submit-register"
            >
              {isPending ? "Đang tạo tài khoản..." : "Đăng ký"}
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
            Đăng ký bằng Google
          </Button>

          <p className="text-center text-sm text-muted-foreground mt-6">
            Đã có tài khoản?{" "}
            <Link href="/login" className="text-primary hover:underline font-medium">
              Đăng nhập
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
