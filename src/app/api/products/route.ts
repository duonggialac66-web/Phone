export const dynamic = 'force-dynamic';
import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const search = searchParams.get("search") || undefined;
  const brandParam = searchParams.get("brand") || undefined;
  const brand = brandParam ? brandParam.split(",") : undefined;
  const minPrice = searchParams.get("minPrice");
  const maxPrice = searchParams.get("maxPrice");
  const sortBy = searchParams.get("sortBy");

  try {
    const products = await prisma.product.findMany({
      where: {
        name: search ? { contains: search, mode: "insensitive" } : undefined,
        brand: brand ? { in: brand } : undefined,
        price: {
          gte: minPrice ? parseFloat(minPrice) : undefined,
          lte: maxPrice ? parseFloat(maxPrice) : undefined,
        },
      },
      orderBy: sortBy === "price_asc" 
        ? { price: "asc" } 
        : sortBy === "price_desc" 
        ? { price: "desc" } 
        : sortBy === "popular"
        ? { id: "desc" } // Simplified popular
        : { createdAt: "desc" },
    });

    const parsedProducts = products.map(p => ({
      ...p,
      images: typeof p.images === 'string' ? JSON.parse(p.images) : p.images,
    }));

    return NextResponse.json(parsedProducts);
  } catch (error) {
    console.error("Error fetching products:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  // TODO: Check admin auth
  try {
    const data = await req.json();
    const product = await prisma.product.create({
      data: {
        name: data.name,
        slug: data.slug,
        description: data.description,
        price: data.price,
        originalPrice: data.originalPrice,
        brand: data.brand,
        imageUrl: data.imageUrl,
        images: data.images ? JSON.stringify(data.images) : "[]",
        stock: data.stock,
        featured: data.featured,
        specs: data.specs,
      },
    });
    return NextResponse.json({
      ...product,
      images: typeof product.images === 'string' ? JSON.parse(product.images) : product.images,
    });
  } catch (error) {
    console.error("Error creating product:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
