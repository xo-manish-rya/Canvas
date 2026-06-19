import { NextResponse, NextRequest } from "next/server";
import { getSession } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { BodySchema } from "@/Schemas/canvas-body";

export const POST = async (req: NextRequest) => {
  try {
    const session = await getSession();
    console.log("SESSION:", session); // temporary debug log

    if (!session || !session.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const parsed = BodySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.issues },
        { status: 400 },
      );
    }

    const { title, content, thumbnail, isFavorite, folderId } = parsed.data;

    const canvas = await prisma.canvas.create({
      data: {
        title,
        content,
        thumbnail,
        isFavorite,
        folderId,
        userId: session.user.id,
      },
      include: { folder: true },
    });

    return NextResponse.json(canvas, { status: 201 });
  } catch (error) {
    console.error("Create canvas error:", error);
    return NextResponse.json(
      {
        error: "Failed to create canvas",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    );
  }
};
