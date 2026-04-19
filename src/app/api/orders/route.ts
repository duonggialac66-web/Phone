export const dynamic = 'force-dynamic';
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const user = await prisma.user.findUnique({ where: { email: session.user.email } });
    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

    const orders = await prisma.order.findMany({
      where: { userId: user.id },
      include: {
        items: {
          include: { product: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const mapped = orders.map((order) => ({
      id: order.id,
      total: order.total,
      status: order.status,
      shippingAddress: order.shippingAddress,
      phone: order.phone,
      createdAt: order.createdAt,
      items: order.items.map((item) => ({
        productId: item.productId,
        productName: item.product.name,
        productImage: item.product.imageUrl,
        price: item.price,
        quantity: item.quantity,
        subtotal: item.subtotal,
      })),
    }));

    return NextResponse.json(mapped);
  } catch (error) {
    console.error("Orders GET error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      include: {
        cart: {
          include: {
            items: {
              include: { product: true },
            },
          },
        },
      },
    });

    if (!user || !user.cart || user.cart.items.length === 0) {
      return NextResponse.json({ error: "Cart is empty" }, { status: 400 });
    }

    const { shippingAddress, phone } = await req.json();
    if (!shippingAddress || !phone) {
      return NextResponse.json({ error: "Missing shipping info" }, { status: 400 });
    }

    const total = user.cart.items.reduce((sum, item) => sum + item.quantity * item.product.price, 0);

    const order = await prisma.$transaction(async (tx) => {
      const newOrder = await tx.order.create({
        data: {
          userId: user.id,
          total,
          status: "pending",
          shippingAddress,
          phone,
          items: {
            create: user.cart!.items.map((item) => ({
              productId: item.productId,
              quantity: item.quantity,
              price: item.product.price,
              subtotal: item.quantity * item.product.price,
            })),
          },
        },
      });

      // Clear cart
      await tx.cartItem.deleteMany({ where: { cartId: user.cart!.id } });

      return newOrder;
    });

    return NextResponse.json(order);
  } catch (error) {
    console.error("Orders POST error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
