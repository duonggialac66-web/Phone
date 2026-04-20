"use client";

import Script from "next/script";

interface ProductSchemaProps {
  id: number;
  name: string;
  description: string;
  brand: string;
  price: number;
  imageUrl: string;
  availability: string;
  ratingValue?: number | null;
  reviewCount?: number;
}

export default function ProductSchema({
  id,
  name,
  description,
  brand,
  price,
  imageUrl,
  availability,
  ratingValue,
  reviewCount,
}: ProductSchemaProps) {
  const jsonLd = {
    "@context": "https://schema.org/",
    "@type": "Product",
    "name": name,
    "image": imageUrl,
    "description": description,
    "brand": {
      "@type": "Brand",
      "name": brand,
    },
    "sku": `PHONE-${id}`,
    "offers": {
      "@type": "Offer",
      "url": `${typeof window !== "undefined" ? window.location.href : ""}`,
      "priceCurrency": "VND",
      "price": price,
      "availability": availability === "InStock" ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      "itemCondition": "https://schema.org/NewCondition",
    },
    ...(ratingValue && {
      "aggregateRating": {
        "@type": "AggregateRating",
        "ratingValue": ratingValue,
        "reviewCount": reviewCount || 0,
      },
    }),
  };

  return (
    <Script
      id={`product-schema-${id}`}
      type="application/ld+json"
      strategy="afterInteractive"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}
