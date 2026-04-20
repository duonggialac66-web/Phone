import { Metadata } from "next";
import ProductDetailClient from "./ProductDetailClient";
import { getProduct } from "@/hooks/api/generated/api";

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id: idStr } = await params;
  const id = parseInt(idStr, 10);
  
  try {
    const product = await getProduct(id);
    
    return {
      title: `${product.name} - PhoneStore chính hãng`,
      description: product.description || `Khám phá ${product.name} tại PhoneStore. Cam kết chính hãng, bảo hành tốt nhất.`,
      openGraph: {
        title: product.name,
        description: product.description || "",
        images: [
          {
            url: product.imageUrl,
            width: 800,
            height: 800,
            alt: product.name,
          },
        ],
        type: "website",
      },
      twitter: {
        card: "summary_large_image",
        title: product.name,
        description: product.description || "",
        images: [product.imageUrl],
      },
    };
  } catch (error) {
    return {
      title: "Sản phẩm không tìm thấy - PhoneStore",
      description: "Chúng tôi không thể tìm thấy sản phẩm này.",
    };
  }
}

export default async function Page({ params }: PageProps) {
  const { id: idStr } = await params;
  const id = parseInt(idStr, 10);

  return <ProductDetailClient id={id} />;
}
