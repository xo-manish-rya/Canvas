import prisma from "@/lib/prisma";
import { NextResponse, NextRequest } from "next/server";
import { getServerSession } from "next-auth";
// import { authConfig } from "@/app/api/auth/[...nextauth]/route";
import { getSession } from "@/lib/auth";
import z from "zod";

const folderUpdateSchema = z
  .object({
    id: z.string(),
    name: z.string().optional(),
    color: z.string().optional(),
  })
  .refine((data) => data.name || data.color, {
    message: "Provide name or color to update",
  });

export const PUT = async (req: NextRequest) => {
  try {
    const session = await getSession();
    if (!session || !session.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const parsed = folderUpdateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", message: parsed.error.message },
        { status: 400 },
      );
    }
    const { id, ...updateData } = parsed.data;

    const existingFolder = await prisma.folder.findFirst({
      where: {
        id,
        userId: session.user.id,
      },
    });

    if (!existingFolder) {
      return NextResponse.json({ error: "folder not found" }, { status: 404 });
    }

    const folder = await prisma.folder.update({
      where: { id },
      data: updateData,
      include: {
        canvases: true,
      },
    });

    return NextResponse.json(folder);
  } catch (error) {
    console.error("Update folder error:", error);
    return NextResponse.json(
      { error: "Failed to update folder" },
      { status: 500 },
    );
  }
};
