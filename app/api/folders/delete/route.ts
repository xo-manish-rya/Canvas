import { NextResponse, NextRequest } from "next/server";
import getServerSession from "next-auth";
// import { authConfig } from "@/app/api/auth/[...nextauth]/route";
import { getSession } from "@/lib/auth";
import prisma from "@/lib/prisma";
import z from "zod";

const deleteQuerySchema = z.object({
  id: z.string(),
});

export const DELETE = async (req: NextRequest) => {
  try {
    const session = await getSession();
    if (!session || !session.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const parsed = deleteQuerySchema.safeParse(
      Object.fromEntries(searchParams),
    );
    if (!parsed.success) {
      return NextResponse.json({ error: "Validation failed" }, { status: 400 });
    }

    const { id } = parsed.data;

    const existingFolder = await prisma.folder.findFirst({
      where: {
        id,
        userId: session.user.id,
      },
      include: { canvases: true },
    });

    if (!existingFolder) {
      return NextResponse.json({ error: "Folder not found" }, { status: 404 });
    }
    await prisma.canvas.updateMany({
      where: { folderId: id },
      data: { folderId: null },
    });
    await prisma.folder.delete({ where: { id } });

    return NextResponse.json({
      success: true,
      message: "Folder deleted successfully",
      id,
      canvasesMovedToRoot: existingFolder.canvases.length,
    });
  } catch (error) {
    console.error("Delete folder error:", error);
    return NextResponse.json(
      {
        error: "Failed to delete folder",
      },
      { status: 500 },
    );
  }
};
