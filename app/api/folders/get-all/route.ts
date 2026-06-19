import { NextResponse, NextRequest } from "next/server";
import { getSession } from "@/lib/auth";
import prisma from "@/lib/prisma";

export const GET = async (req: NextRequest) => {
  try {
    const session = await getSession();

    if (!session || !session.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const folders = await prisma.folder.findMany({
      where: { userId: session.user.id },
      include: { canvases: true },
      orderBy: { createdAt: "asc" },
    });

    return NextResponse.json(folders, { status: 200 });
  } catch (error) {
    console.error("[GET ALL FOLDERS]", error);
    return NextResponse.json(
      { error: "Failed to fetch folders" },
      { status: 500 },
    );
  }
};
