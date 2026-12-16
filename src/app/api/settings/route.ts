import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/guards";

export async function GET() {
  const guard = await requireAdmin();
  if (guard.denied) return guard.denied;

  try {
    let settings = await prisma.storeSettings.findUnique({
      where: { id: "default" },
    });

    if (!settings) {
      settings = await prisma.storeSettings.create({
        data: { id: "default" },
      });
    }

    return NextResponse.json(settings);
  } catch (error) {
    console.error("Error fetching settings:", error);
    return NextResponse.json({ error: "Failed to fetch settings" }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  const guard = await requireAdmin();
  if (guard.denied) return guard.denied;

  try {
    const body = await request.json();
    if ("taxRate" in body) {
      const t = Number(body.taxRate);
      if (!Number.isFinite(t) || t < 0 || t > 100) {
        return NextResponse.json({ error: "taxRate must be between 0 and 100" }, { status: 400 });
      }
    }
    delete body.id;

    const settings = await prisma.storeSettings.upsert({
      where: { id: "default" },
      update: body,
      create: { id: "default", ...body },
    });

    return NextResponse.json(settings);
  } catch (error) {
    console.error("Error updating settings:", error);
    return NextResponse.json({ error: "Failed to update settings" }, { status: 500 });
  }
}
