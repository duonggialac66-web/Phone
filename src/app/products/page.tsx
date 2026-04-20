import { Metadata } from "next";
import ProductsClient from "./ProductsClient";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";

interface PageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export async function generateMetadata({ searchParams }: PageProps): Promise<Metadata> {
  const params = await searchParams;
  const brand = typeof params.brand === "string" ? params.brand : undefined;
  const search = typeof params.search === "string" ? params.search : undefined;

  let title = "Danh mục sản phẩm | PhoneStore";
  let description = "Khám phá bộ sưu tập điện thoại chính hãng Apple, Samsung, Xiaomi, OPPO với giá tốt nhất tại PhoneStore.";

  if (brand) {
    title = `Điện thoại ${brand} chính hãng | PhoneStore`;
    description = `Mua ngay điện thoại ${brand} chính hãng, trả góp 0%, bảo hành uy tín tại PhoneStore.`;
  } else if (search) {
    title = `Kết quả tìm kiếm cho "${search}" | PhoneStore`;
  }

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
    },
  };
}

export default function Page() {
  return (
    <Suspense fallback={
      <div className="min-h-screen pt-32 pb-16 max-w-7xl mx-auto px-6">
        <Skeleton className="h-10 w-64 mb-8" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          <Skeleton className="h-96" />
          <div className="md:col-span-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10">
            {[...Array(6)].map((_, i) => <Skeleton key={i} className="aspect-[3/4] rounded-[2rem]" />)}
          </div>
        </div>
      </div>
    }>
      <ProductsClient />
    </Suspense>
  );
}
