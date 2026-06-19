import { NextResponse, NextRequest } from "next/server";
import { getSession } from "@/lib/auth";
import prisma from "@/lib/prisma";
import z from "zod";

const QuerySchema = z.object({
  folderId: z.string().optional(),
  search: z.string().optional(),
  isFavorite: z.enum(["true", "false"]).optional(),
});

export const GET = async (req: NextRequest) => {
  try {
    const session = await getSession();

    if (!session || !session.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const parsed = QuerySchema.safeParse(Object.fromEntries(searchParams));

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid query params" },
        { status: 400 },
      );
    }

    const { folderId, search, isFavorite } = parsed.data;

    const canvases = await prisma.canvas.findMany({
      where: {
        userId: session.user.id,
        ...(folderId && { folderId }),
        ...(isFavorite && { isFavorite: isFavorite === "true" }),
        ...(search && { title: { contains: search, mode: "insensitive" } }),
      },
      include: { folder: true },
      orderBy: { updatedAt: "desc" },
    });

    return NextResponse.json(canvases);
  } catch (error) {
    console.error("[GET ALL CANVASES]", error);
    return NextResponse.json(
      { error: "Failed to fetch canvases" },
      { status: 500 },
    );
  }
};
