"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import ProductCard from "@/components/ProductCard";
import { useGetProducts } from "@workspace/api-client-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

const BRANDS = ["Apple", "Samsung", "Xiaomi", "Oppo", "Vivo", "Realme", "OnePlus", "Google"];

export default function Products() {
  const searchParams = useSearchParams();

  const [searchText, setSearchText] = useState(searchParams.get("search") ?? "");
  const [selectedBrands, setSelectedBrands] = useState<string[]>(
    searchParams.get("brand") ? searchParams.get("brand")!.split(",") : []
  );
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 50000000]);
  const [sortBy, setSortBy] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState(searchText);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchText), 400);
    return () => clearTimeout(timer);
  }, [searchText]);

  const { data: products, isLoading } = useGetProducts({
    search: debouncedSearch || undefined,
    brand: selectedBrands.length > 0 ? selectedBrands.join(",") : undefined,
    minPrice: priceRange[0] > 0 ? priceRange[0] : undefined,
    maxPrice: priceRange[1] < 50000000 ? priceRange[1] : undefined,
    sortBy: (sortBy as "price_asc" | "price_desc" | "newest" | "popular") || undefined,
  });



  const filteredProducts = products;

  const toggleBrand = (brand: string) => {
    setSelectedBrands((prev) =>
      prev.includes(brand) ? prev.filter((b) => b !== brand) : [...prev, brand]
    );
  };

  const clearFilters = () => {
    setSearchText("");
    setSelectedBrands([]);
    setPriceRange([0, 50000000]);
    setSortBy("");
  };

  const FilterPanel = () => (
    <div className="space-y-6">


      {/* Price range */}
      <div>
        <Label className="text-sm font-semibold mb-3 block">Giá</Label>
        <div className="px-2">
          <Slider
            min={0}
            max={50000000}
            step={500000}
            value={priceRange}
            onValueChange={(v) => setPriceRange(v as [number, number])}
            className="mb-3"
            data-testid="slider-price"
          />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>{priceRange[0].toLocaleString("vi-VN")}đ</span>
            <span>{priceRange[1].toLocaleString("vi-VN")}đ</span>
          </div>
        </div>
      </div>

      {/* Brands */}
      <div>
        <Label className="text-sm font-semibold mb-3 block">Thương hiệu</Label>
        <div className="space-y-2">
          {BRANDS.map((brand) => (
            <div key={brand} className="flex items-center gap-2">
              <Checkbox
                id={`brand-${brand}`}
                checked={selectedBrands.includes(brand)}
                onCheckedChange={() => toggleBrand(brand)}
                data-testid={`checkbox-brand-${brand}`}
              />
              <label htmlFor={`brand-${brand}`} className="text-sm cursor-pointer">{brand}</label>
            </div>
          ))}
        </div>
      </div>

      <Button variant="outline" size="sm" onClick={clearFilters} className="w-full" data-testid="button-clear-filters">
        Xóa bộ lọc
      </Button>
    </div>
  );

  return (
    <div className="min-h-screen pt-32 pb-16">
      <div className="max-w-7xl mx-auto px-6">
        {/* Header */}
        <div className="mb-16">
          <h1 className="text-4xl font-bold font-serif tracking-tight mb-2 uppercase">The Catalog.</h1>
          <p className="text-white/40 text-sm font-light">
            {filteredProducts?.length ?? 0} Masterpieces available
          </p>
        </div>


        {/* Search + Sort bar */}
        <div className="flex gap-4 mb-12">
          <div className="relative flex-1 group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-white/20 group-hover:text-white/60 transition-colors" />
            <Input
              placeholder="Search by model or series..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              className="pl-12 h-14 bg-white/[0.03] border-white/5 rounded-2xl focus:ring-1 focus:ring-white/20 transition-all font-light"
              data-testid="input-search"
            />
          </div>

          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-[200px] h-14 bg-white/[0.03] border-white/5 rounded-2xl font-light" data-testid="select-sort">
              <SelectValue placeholder="Sort Collection" />
            </SelectTrigger>
            <SelectContent className="glass">
              <SelectItem value="newest">Latest Releases</SelectItem>
              <SelectItem value="price_asc">Price: Low to High</SelectItem>
              <SelectItem value="price_desc">Price: High to Low</SelectItem>
              <SelectItem value="popular">Popularity</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex gap-12">
          {/* Sidebar filter - desktop */}
          <aside className="hidden lg:block w-72 flex-shrink-0">
            <div className="glass-light rounded-[2rem] p-8 sticky top-28">
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-xs uppercase tracking-[0.2em] font-medium text-white/60">Filters</h3>
                <SlidersHorizontal className="h-3 w-3 text-white/30" />
              </div>
              <FilterPanel />
            </div>
          </aside>

          {/* Product grid */}
          <div className="flex-1">
            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-10">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="glass-light rounded-[2rem] aspect-[3/4] animate-pulse" />
                ))}
              </div>
            ) : filteredProducts?.length === 0 ? (
              <div className="text-center py-32 glass-light rounded-[3rem]">
                <Search className="h-10 w-10 text-white/10 mx-auto mb-6" />
                <h3 className="font-medium text-lg mb-2">No masterpieces found.</h3>
                <p className="text-white/30 text-sm font-light">Refine your search criteria or explore other brands.</p>
                <Button variant="outline" onClick={clearFilters} className="mt-8 rounded-full px-8 text-xs uppercase tracking-widest" data-testid="button-reset-search">
                  Clear All Filters
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-10">
                {filteredProducts?.map((p) => <ProductCard key={p.id} product={p} />)}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );

}

