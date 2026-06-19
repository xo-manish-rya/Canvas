import prisma from "@/lib/prisma";
import { NextResponse, NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { getSession } from "@/lib/auth";
import z from "zod";

const BodySchema = z.object({
  canvasId: z
    .string()
    .regex(/^[a-f\d]{24}$/i, { message: "Invalid canvas ID" }),
});

export const POST = async (req: NextRequest) => {
  try {
    const session = await getSession();
    if (!session || !session.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const parsed = BodySchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(parsed.error.issues, { status: 400 });
    }
    const { canvasId } = parsed.data;

    const existingCanvas = await prisma.canvas.findFirst({
      where: { id: canvasId, userId: session.user.id },
    });

    if (!existingCanvas) {
      return NextResponse.json({ error: "Canvas not found" }, { status: 404 });
    }

    const canvas = await prisma.canvas.update({
      where: { id: canvasId },
      data: { folderId: null },
      include: { folder: true },
    });

    return NextResponse.json(canvas);
  } catch (error) {
    console.error("[REMOVE FROM FOLDER]", error);
    return NextResponse.json(
      { error: "Failed to remove canvas from folder" },
      {
        status: 500,
      },
    );
  }
};
