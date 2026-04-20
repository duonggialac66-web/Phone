export const dynamic = 'force-dynamic';
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);
  // Simple check for now, in a real app check isAdmin
  if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    if (!(session?.user as any)?.isAdmin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const totalOrders = await prisma.order.count();
    const totalUsers = await prisma.user.count();
    const totalProducts = await prisma.product.count();
    const totalPosts = (prisma as any).post.count();
    const pendingOrders = await prisma.order.count({ where: { status: "pending" } });
    
    const orders = await prisma.order.findMany();
    const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);

    const recentOrdersRaw = await prisma.order.findMany({
      take: 10,
      orderBy: { createdAt: "desc" },
      include: { user: true },
    });

    const recentOrders = recentOrdersRaw.map((o) => ({
      id: o.id,
      userId: o.userId,
      userName: o.user.name,
      total: o.total,
      status: o.status,
      createdAt: o.createdAt,
    }));

    return NextResponse.json({
      totalOrders,
      totalRevenue,
      totalUsers,
      totalProducts,
      totalPosts: await totalPosts,
      pendingOrders,
      recentOrders,
    });
  } catch (error) {
    console.error("Admin stats error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
