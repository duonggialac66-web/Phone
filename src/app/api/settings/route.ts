export const dynamic = 'force-dynamic';
import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const key = searchParams.get("key");

  try {
    if (key) {
      const setting = await prisma.appSetting.findUnique({ where: { key } });
      if (!setting) {
        return NextResponse.json({ value: null }, { status: 404 });
      }
      return NextResponse.json({ key: setting.key, value: JSON.parse(setting.value) });
    }

    const settings = await prisma.appSetting.findMany();
    const result = settings.reduce((acc, curr) => {
      try {
        acc[curr.key] = JSON.parse(curr.value);
      } catch (e) {
        acc[curr.key] = curr.value;
      }
      return acc;
    }, {} as Record<string, any>);

    return NextResponse.json(result);
  } catch (error) {
    console.error("Error fetching settings:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user || !(session.user as any).isAdmin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { key, value } = body;

    if (!key || value === undefined) {
      return NextResponse.json({ error: "Key and Value are required" }, { status: 400 });
    }

    const stringValue = typeof value === 'string' ? value : JSON.stringify(value);

    // Using traditional find+create/update since Neon HTTP doesn't fully support upsert flawlessly sometimes
    let setting = await prisma.appSetting.findUnique({ where: { key } });

    if (setting) {
      setting = await prisma.appSetting.update({
        where: { key },
        data: { value: stringValue },
      });
    } else {
      setting = await prisma.appSetting.create({
        data: { key, value: stringValue },
      });
    }

    return NextResponse.json({ key: setting.key, value: JSON.parse(setting.value) });
  } catch (error) {
    console.error("Error updating setting:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
