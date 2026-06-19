import { NextResponse, NextRequest } from "next/server";
import prisma from "@/lib/prisma";

export const POST = async (req: NextRequest) => {
  try {
    const body = await req.json();

    if (!body.canvasId) {
      return NextResponse.json(
        { error: "Canvas ID is required" },
        { status: 400 },
      );
    }
    const canvas = await prisma.canvas.update({
      where: { id: body.canvasId },
      data: {
        folderId: body.folderId || null,
      },
      include: {
        folder: true,
      },
    });

    return NextResponse.json(canvas);
  } catch (error) {
    console.error("Move canvas error:", error);
    return NextResponse.json(
      { error: "Failed to move canvas" },
      { status: 500 },
    );
  }
};
