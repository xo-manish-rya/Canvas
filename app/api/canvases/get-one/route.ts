import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { z } from "zod";

const QuerySchema = z.object({
  id: z.string().regex(/^[a-f\d]{24}$/i, { message: "Invalid ID" }),
});

export const GET = async (req: NextRequest) => {
  try {
    const { searchParams } = new URL(req.url);
    const parsed = QuerySchema.safeParse(Object.fromEntries(searchParams));
    // const id = searchParams.get("id");

    if (!parsed.success) {
      return NextResponse.json({ error: "Validation failed" }, { status: 400 });
    }

    const canvas = await prisma.canvas.findUnique({
      where: { id: parsed.data.id },
      include: {
        folder: true,
      },
    });

    if (!canvas) {
      return NextResponse.json({ error: "Canvas not found" }, { status: 404 });
    }
    return NextResponse.json(canvas);
  } catch (error) {
    console.error("[GET CANVAS]", error);
    return NextResponse.json(
      { error: "Failed to fetch canvas" },
      { status: 500 },
    );
  }
};
