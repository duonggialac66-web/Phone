"use client";

import { useState } from "react";

interface ProductImageGalleryProps {
  mainImage: string;
  images: string[];
  brand: string;
  name: string;
}

export default function ProductImageGallery({ mainImage, images, brand, name }: ProductImageGalleryProps) {
  const [selectedImage, setSelectedImage] = useState(0);
  const allImages = [mainImage, ...images].filter(Boolean);

  return (
    <div className="flex flex-col items-center">
      <div className="glass rounded-2xl overflow-hidden aspect-square mb-4 max-w-[500px] w-full flex items-center justify-center p-12 bg-[radial-gradient(circle_at_center,_rgba(255,255,255,0.05)_0%,_transparent_70%)]" data-testid="img-product-main">
        <img
          src={allImages[selectedImage] || mainImage}
          alt={name}
          className="w-full h-full object-contain transition-transform duration-500 hover:scale-110"
          onError={(e) => {
            const t = e.target as HTMLImageElement;
            t.src = `https://placehold.co/600x600/1a2744/60a5fa?text=${encodeURIComponent(brand)}`;
          }}
        />
      </div>
      {allImages.length > 1 && (
        <div className="grid grid-cols-5 gap-2">
          {allImages.map((img, i) => (
            <button
              key={i}
              onClick={() => setSelectedImage(i)}
              className={`glass rounded-lg overflow-hidden aspect-square border-2 transition-all ${selectedImage === i ? "border-primary" : "border-transparent hover:border-border"}`}
              data-testid={`button-image-${i}`}
            >
              <img
                src={img}
                alt=""
                className="w-full h-full object-cover"
                onError={(e) => {
                  const t = e.target as HTMLImageElement;
                  t.src = `https://placehold.co/100x100/1a2744/60a5fa?text=${i + 1}`;
                }}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
