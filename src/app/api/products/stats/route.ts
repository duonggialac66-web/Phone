export const dynamic = 'force-dynamic';
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    const totalProducts = await prisma.product.count();
    
    // Get unique brands from Product table
    const uniqueBrands = await prisma.product.groupBy({
      by: ['brand'],
    });

    return NextResponse.json({
      totalProducts,
      totalBrands: uniqueBrands.length,
    });
  } catch (error) {
    console.error("Error fetching product stats:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
