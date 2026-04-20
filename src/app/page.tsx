"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Shield, Truck, Phone, Award, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import ProductCard from "@/components/ProductCard";
import Phone3DWrapper from "@/components/Phone3DWrapper";
import FeaturedJournal from "@/components/FeaturedJournal";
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
      <section className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden pt-36">

        {/* Background glow emitters */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-primary/10 rounded-full blur-[140px] pointer-events-none" />
        
        <div className="relative z-10 w-full max-w-7xl mx-auto px-6 flex flex-col items-center text-center">
          <div className="reveal space-y-6">
            <div className="inline-block px-4 py-1.5 rounded-full glass-light text-[11px] uppercase tracking-[0.3em] text-white/60 mb-4">
              The Future of Mobile
            </div>
            
            <h1 className="text-7xl md:text-9xl font-bold font-serif tracking-tighter leading-none">
              <span className="gradient-text">PURE.</span><br />
              <span className="text-white">POWER.</span>
            </h1>
            
            <p className="max-w-lg mx-auto text-white/40 text-sm md:text-base leading-relaxed tracking-wide font-light">
              Trải nghiệm công nghệ tinh giản đến mức cốt lõi tuyệt đối. Minimal design, maximum performance.
            </p>

            <div className="flex items-center justify-center gap-8 pt-6">
              <Button size="lg" className="rounded-full px-10 bg-white text-black hover:bg-white/90 transition-all font-medium" onClick={() => router.push("/products")}>
                Khám phá ngay
              </Button>

              <button 
                onClick={() => router.push("/products")}
                className="text-white/60 hover:text-white transition-colors text-sm uppercase tracking-widest font-medium"
              >
                View Catalog
              </button>
            </div>
          </div>

          {/* Cinematic 3D Showcase */}
          <div className="relative w-full h-[500px] md:h-[700px] mt-10 md:mt-16 pointer-events-none">
            <Phone3DWrapper />
            {/* Stage reflection */}
            <div className="absolute bottom-10 left-1/2 -translate-x-1/2 w-3/4 h-32 bg-primary/20 blur-[100px] rounded-[100%] opacity-30" />
          </div>
        </div>
      </section>




      <section className="py-32">
        <div className="max-w-7xl mx-auto px-6">
          <div className="mb-16">
            <h2 className="text-4xl font-bold font-serif tracking-tight">CRAFTED BY.</h2>
            <p className="text-white/40 mt-2 font-light">Explore the elite world of mobile manufacturing.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 auto-rows-[240px]">
            {topBrands.map((brand, idx) => {
              const isLarge = brand.slug === "apple" || brand.slug === "samsung";
              return (
                <Link
                  key={brand.slug}
                  href={`/products?brand=${brand.name}`}
                  className={`${isLarge ? "md:col-span-2 md:row-span-2" : "md:col-span-1"}`}
                >
                  <div className="bento-card h-full flex flex-col justify-between group">
                    <div>
                      <h3 className="text-2xl font-bold mb-2 group-hover:gradient-text transition-all tracking-tight">
                        {brand.name}
                      </h3>
                      <p className="text-sm text-white/40 font-light leading-relaxed">
                        {brand.description}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-white/30 group-hover:text-white transition-colors mt-4">
                      Explore Series <ChevronRight className="h-3 w-3" />
                    </div>
                    
                    {/* Brand glow decoration */}
                    <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 blur-[80px] opacity-0 group-hover:opacity-20 transition-opacity ${
                      brand.slug === 'apple' ? 'bg-white' : 
                      brand.slug === 'samsung' ? 'bg-blue-500' : 'bg-primary'
                    }`} />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>


      {/* Featured products */}
      <section className="py-32 relative overflow-hidden">
        <div className="ambient-glow top-0 right-0 w-[400px] h-[400px] bg-primary/5" />
        
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row items-end justify-between mb-16 gap-6">
            <div className="max-w-xl">
              <h2 className="text-4xl font-bold font-serif tracking-tight">CURATED LIST.</h2>
              <p className="text-white/40 mt-2 font-light">Handpicked masterpieces, selected for the discerning individual.</p>
            </div>
            <button 
              onClick={() => router.push("/products")}
              className="text-white/60 hover:text-white transition-colors text-[10px] uppercase tracking-[0.3em] font-medium border-b border-white/20 pb-1"
            >
              See the collection
            </button>
          </div>

          {featuredLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="glass-light rounded-[2rem] aspect-[3/4] animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
              {featured?.slice(0, 4).map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          )}
        </div>
      </section>

      {/* Featured Journal */}
      <section className="py-32 bg-[#050505] relative">
         <FeaturedJournal />
      </section>

      {/* Footer */}
      <footer className="py-20 border-t border-white/5 pb-32">
        <div className="max-w-7xl mx-auto px-6 flex flex-col items-center">
          <span className="font-bold text-2xl tracking-tighter gradient-text font-serif mb-4">PHONΞ.</span>
          <p className="text-[10px] text-white/20 uppercase tracking-[0.4em]">
            &copy; Cửa hàng điện thoại uy tín
          </p>
        </div>
      </footer>
    </div>
  );
}

