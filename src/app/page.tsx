"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Shield, Truck, Phone, Award, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import ProductCard from "@/components/ProductCard";
import Phone3DWrapper from "@/components/Phone3DWrapper";
import { useGetFeaturedProducts, useGetProductStats } from "@workspace/api-client-react";

export default function Home() {
  const router = useRouter();
  const { data: featured, isLoading: featuredLoading } = useGetFeaturedProducts();
  const { data: stats } = useGetProductStats();

  const trustFeatures = [
    { icon: Shield, title: "Chính hãng 100%", desc: "Sản phẩm có bảo hành chính hãng" },
    { icon: Truck, title: "Giao hàng nhanh", desc: "Giao trong 2-4 giờ nội thành" },
    { icon: Phone, title: "Hỗ trợ 24/7", desc: "Tư vấn miễn phí mọi lúc" },
    { icon: Award, title: "Top thương hiệu", desc: "Apple, Samsung, Xiaomi, OPPO..." },
  ];

  const topBrands = [
    { name: "Apple", slug: "apple", description: "iPhone, iPad và hệ sinh thái Apple" },
    { name: "Samsung", slug: "samsung", description: "Galaxy S, Z, A series đỉnh cao" },
    { name: "Xiaomi", slug: "xiaomi", description: "Cấu hình mạnh mẽ, giá thành hợp lý" },
    { name: "OPPO", slug: "oppo", description: "Thiết kế thời thượng, chuyên gia camera" },
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16">
        {/* Background glow */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/3 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
          <div className="absolute bottom-1/3 right-1/4 w-80 h-80 bg-purple-600/10 rounded-full blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/5 rounded-full blur-[100px]" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-2 gap-16 items-center">
          {/* Text content */}
          <div className="z-10">
            <div className="inline-flex items-center gap-2 glass rounded-full px-4 py-2 mb-6 border border-primary/30">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
              <span className="text-sm text-muted-foreground">
                {stats ? `${stats.totalProducts}+ sản phẩm` : "Sản phẩm chính hãng"}
              </span>
            </div>

            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold font-serif leading-tight mb-6">
              <span className="gradient-text">Điện thoại</span>
              <br />
              <span className="text-foreground">đỉnh cao</span>
              <br />
              <span className="text-muted-foreground text-4xl sm:text-5xl font-normal">công nghệ</span>
            </h1>

            <p className="text-muted-foreground text-lg mb-8 max-w-md leading-relaxed">
              Khám phá bộ sưu tập điện thoại cao cấp từ các thương hiệu hàng đầu thế giới.
              Chính hãng, bảo hành đầy đủ, giao hàng nhanh chóng.
            </p>

            <div className="flex flex-wrap gap-4">
              <Button size="lg" className="gap-2 glow-blue-sm" onClick={() => router.push("/products")} data-testid="button-shop-now">
                Mua ngay
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button size="lg" variant="outline" onClick={() => router.push("/products")} data-testid="button-browse">
                Xem tất cả
              </Button>
            </div>

            {/* Stats */}
            {stats && (
              <div className="grid grid-cols-3 gap-6 mt-12 pt-8 border-t border-border/50">
                <div>
                  <p className="text-2xl font-bold text-primary">{stats.totalProducts}+</p>
                  <p className="text-xs text-muted-foreground">Sản phẩm</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-primary">{stats.totalBrands}+</p>
                  <p className="text-xs text-muted-foreground">Thương hiệu</p>
                </div>
              </div>
            )}
          </div>

          {/* 3D Phone */}
          <div className="relative h-[500px] lg:h-[600px] z-10">
            <div className="absolute inset-0 bg-gradient-to-b from-primary/10 to-transparent rounded-3xl" />
            <Phone3DWrapper />
          </div>
        </div>
      </section>

      {/* Trust features */}
      <section className="py-16 border-y border-border/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {trustFeatures.map((f) => (
              <div key={f.title} className="glass rounded-xl p-6 hover:border-primary/30 transition-all">
                <f.icon className="h-6 w-6 text-primary mb-3" />
                <h3 className="font-semibold text-sm mb-1">{f.title}</h3>
                <p className="text-xs text-muted-foreground">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-10">
            <div>
              <h2 className="text-3xl font-bold font-serif">Thương hiệu</h2>
              <p className="text-muted-foreground mt-1">Tìm điện thoại theo thương hiệu yêu thích</p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {topBrands.map((brand) => (
              <Link
                key={brand.slug}
                href={`/products?brand=${brand.name}`}
                data-testid={`card-brand-${brand.slug}`}
              >
                <div className="glass rounded-xl p-6 hover:border-primary/40 transition-all duration-300 hover:-translate-y-1 group cursor-pointer">
                  <h3 className="font-semibold mb-1 group-hover:text-primary transition-colors">
                    {brand.name}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {brand.description}
                  </p>
                  <ChevronRight className="h-4 w-4 text-muted-foreground mt-2 group-hover:text-primary transition-colors group-hover:translate-x-1" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured products */}
      <section className="py-20 bg-card/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-10">
            <div>
              <h2 className="text-3xl font-bold font-serif">Sản phẩm nổi bật</h2>
              <p className="text-muted-foreground mt-1">Những chiếc điện thoại được yêu thích nhất</p>
            </div>
            <Button variant="outline" onClick={() => router.push("/products")} className="hidden sm:flex gap-2">
              Xem thêm <ArrowRight className="h-4 w-4" />
            </Button>
          </div>

          {featuredLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="glass rounded-xl overflow-hidden">
                  <Skeleton className="aspect-square" />
                  <div className="p-4 space-y-2">
                    <Skeleton className="h-3 w-16" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-9 w-full" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
              {featured?.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          )}

          <div className="mt-8 text-center sm:hidden">
            <Button variant="outline" onClick={() => router.push("/products")} className="gap-2">
              Xem tất cả sản phẩm <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-border/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded bg-primary flex items-center justify-center">
                <Phone className="h-3 w-3 text-white" />
              </div>
              <span className="font-bold gradient-text font-serif">PhoneStore</span>
            </div>
            <p className="text-xs text-muted-foreground">
              © 2024 PhoneStore. Cua hang dien thoai chinh hang.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
