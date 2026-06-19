import { NextResponse, NextRequest } from "next/server";
// import { authConfig } from "@/app/api/auth/[...nextauth]/route";
import { getSession } from "@/lib/auth";
import prisma from "@/lib/prisma";

export const DELETE = async (req: NextRequest) => {
  try {
    const session = await getSession();
    if (!session || !session.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { error: "Canvas ID is required" },
        { status: 400 },
      );
    }
    const existingCanvas = await prisma.canvas.findUnique({
      where: { id },
    });

    if (!existingCanvas) {
      return NextResponse.json(
        {
          error: "Canvas not found",
        },
        { status: 404 },
      );
    }

    await prisma.canvas.delete({
      where: { id },
    });
    return NextResponse.json({
      success: true,
      message: "Canvas deleted successfully",
      id,
    });
  } catch (error) {
    console.error("Delete canvas error:", error);
    return NextResponse.json(
      { error: "Failed to delete canvas" },
      { status: 500 },
    );
  }
};
