import { NextResponse, NextRequest } from "next/server";
import { BodySchema } from "@/Schemas/canvas-body";
import prisma from "@/lib/prisma";
import z from "zod";

const UpdateSchema = z.object({
  id: z.string().regex(/^[a-f\d]{24}$/i, { message: "Invalid ID" }),
  title: z.string().optional(),
  content: z.string().min(1).optional(),
  thumbnail: z.string().optional(),
  isFavorite: z.boolean().optional(),
  folderId: z
    .string()
    .regex(/^[a-f\d]{24}$/i)
    .optional()
    .nullable(),
});

export const PUT = async (req: NextRequest) => {
  try {
    // const body = await req.json();
    const parsed = UpdateSchema.safeParse(await req.json());

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Validation failed",
          details: parsed.error.issues,
        },
        {
          status: 400,
        },
      );
    }
    const { id, ...data } = parsed.data;

    const existingCanvas = await prisma.canvas.findUnique({ where: { id } });

    if (!existingCanvas) {
      return NextResponse.json({ error: "Canvas not found" }, { status: 404 });
    }

    const canvas = await prisma.canvas.update({
      where: { id },
      data,
      include: { folder: true },
    });
    return NextResponse.json(canvas);
  } catch (error) {
    console.error("Update canvas error:", error);
    return NextResponse.json(
      { error: "Failed to update canvas" },
      { status: 500 },
    );
  }
};
