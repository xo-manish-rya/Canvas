import { NextResponse, NextRequest } from "next/server";
import { getSession } from "@/lib/auth";
import { FolderSchema } from "@/Schemas/folder-schema";
import prisma from "@/lib/prisma";

export const POST = async (req: NextRequest) => {
  try {
    const session = await getSession();

    if (!session || !session.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const parsed = FolderSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", message: parsed.error.message },
        { status: 400 },
      );
    }

    const { name, color } = parsed.data;

    const existingFolder = await prisma.folder.findFirst({
      where: { name, userId: session.user.id },
    });

    if (existingFolder) {
      return NextResponse.json(
        { error: "Folder with this name already exists" },
        { status: 409 },
      );
    }

    const folder = await prisma.folder.create({
      data: { name, color, userId: session.user.id },
    });

    return NextResponse.json(folder, { status: 201 });
  } catch (error) {
    console.error("Create folder error:", error);
    return NextResponse.json(
      { error: "Failed to create folder" },
      { status: 500 },
    );
  }
};
