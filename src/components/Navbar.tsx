"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ShoppingCart, User, LogOut, LayoutDashboard, Package, Search, Menu, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/contexts/AuthContext";
import { useCart } from "@/contexts/CartContext";
import { motion, AnimatePresence } from "framer-motion";
import { useQueryClient } from "@tanstack/react-query";
import { getGetMeQueryKey, getGetCartQueryKey } from "@workspace/api-client-react";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isAdmin, logout: authLogout } = useAuth();
  const { cart } = useCart();
  const itemCount = cart?.itemCount || 0;
  const queryClient = useQueryClient();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (pathname === "/login" || pathname === "/register") return null;

  const handleLogout = async () => {
    await authLogout();
    queryClient.invalidateQueries({ queryKey: getGetMeQueryKey() });
    queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
    router.push("/");
  };

  const navLinks = [
    { href: "/", label: "Trang chủ" },
    { href: "/products", label: "Sản phẩm" },
    { href: "/blog", label: "Tin tức" },
    { href: "/about", label: "Về chúng tôi" },
  ];

  const menuVariants = {
    closed: { opacity: 0, x: "100%", transition: { duration: 0.3, ease: "easeInOut" as const } },
    open: { opacity: 1, x: 0, transition: { duration: 0.4, ease: "easeOut" as const } }
  };

  const linkVariants = {
    closed: { opacity: 0, x: 20 },
    open: (i: number) => ({
      opacity: 1,
      x: 0,
      transition: { delay: 0.1 + i * 0.1, duration: 0.4, ease: "easeOut" as const }
    })
  };

  return (
    <>
      <nav className="fixed top-4 left-1/2 -translate-x-1/2 z-[100] w-[95%] max-w-4xl glass-pill">
        <div className="px-6 w-full">
          <div className="flex items-center justify-between h-14">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-4 group">
              <span className="font-bold text-xl tracking-tighter gradient-text font-serif group-hover:scale-105 transition-all">PHONΞ.</span>
            </Link>

            {/* Desktop nav */}
            <div className="hidden md:flex items-center gap-10">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`text-[13px] uppercase tracking-widest font-medium transition-all hover:text-white ${pathname === link.href ? "text-white" : "text-white/40"}`}
                >
                  {link.label}
                </Link>
              ))}
            </div>

            {/* Right side */}
            <div className="flex items-center gap-3">
              <Button variant="ghost" size="icon" onClick={() => router.push("/products")} data-testid="button-search">
                <Search className="h-4 w-4" />
              </Button>

              <Link href="/cart">
                <Button id="cart-icon-target" variant="ghost" size="icon" className="relative" data-testid="button-cart">
                  <ShoppingCart className="h-4 w-4" />
                  {itemCount > 0 && (
                    <Badge className="absolute -top-1 -right-1 h-5 w-5 p-0 flex items-center justify-center text-[10px] bg-primary animate-cart-popup" data-testid="badge-cart-count">
                      {itemCount}
                    </Badge>
                  )}
                </Button>
              </Link>

              {user ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" data-testid="button-user-menu">
                      <User className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <DropdownMenuLabel>
                      <div>
                        <p className="font-medium text-sm">{user.name}</p>
                        <p className="text-xs text-muted-foreground">{user.email}</p>
                        {isAdmin && <Badge variant="secondary" className="mt-1 text-[10px]">Admin</Badge>}
                      </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => router.push("/orders")} data-testid="menu-item-orders">
                      <Package className="mr-2 h-4 w-4" /> Đơn hàng của tôi
                    </DropdownMenuItem>
                    {isAdmin && (
                      <>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => router.push("/admin")} data-testid="menu-item-admin">
                          <LayoutDashboard className="mr-2 h-4 w-4" /> Admin Dashboard
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => router.push("/admin/products")} data-testid="menu-item-admin-products">
                          <Package className="mr-2 h-4 w-4" /> Quản lý sản phẩm
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => router.push("/admin/settings")} data-testid="menu-item-settings">
                          <Package className="mr-2 h-4 w-4" /> Cài đặt chung
                        </DropdownMenuItem>
                      </>
                    )}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleLogout} className="text-destructive" data-testid="menu-item-logout">
                      <LogOut className="mr-2 h-4 w-4" /> Đăng xuất
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <Button size="sm" onClick={() => router.push("/login")} data-testid="button-login">
                  Đăng nhập
                </Button>
              )}

              {/* Mobile menu toggle */}
              <Button
                variant="ghost"
                size="icon"
                className="md:hidden z-[110]"
                onClick={() => setMobileOpen(!mobileOpen)}
                data-testid="button-mobile-menu"
              >
                {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Cinematic Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-md z-[80] md:hidden"
            />
            <motion.div
              variants={menuVariants}
              initial="closed"
              animate="open"
              exit="closed"
              className="fixed top-0 right-0 bottom-0 w-full max-w-sm bg-background/80 backdrop-blur-xl border-l border-white/5 z-[90] md:hidden p-8 pt-32"
            >
              <div className="flex flex-col gap-8">
                {navLinks.map((link, i) => (
                  <motion.div key={link.href} custom={i} variants={linkVariants}>
                    <Link
                      href={link.href}
                      className={`text-2xl font-serif tracking-tighter ${pathname === link.href ? "text-primary" : "text-white/60"}`}
                      onClick={() => setMobileOpen(false)}
                    >
                      {link.label}
                    </Link>
                  </motion.div>
                ))}
                {isAdmin && (
                   <motion.div custom={navLinks.length} variants={linkVariants}>
                     <Link
                       href="/admin"
                       className="text-2xl font-serif tracking-tighter text-white/60"
                       onClick={() => setMobileOpen(false)}
                     >
                       Admin Panel
                     </Link>
                   </motion.div>
                )}
              </div>

              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="absolute bottom-12 left-8"
              >
                <span className="font-bold text-3xl tracking-tighter gradient-text font-serif">PHONΞ.</span>
                <p className="text-[10px] text-white/20 uppercase tracking-[0.4em] mt-2">The Future of Mobile</p>
              </motion.div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
