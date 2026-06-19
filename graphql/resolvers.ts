import { prisma } from "@/lib/prisma";

export const resolvers = {
  //? QUERIES
  Query: {
    //* Get all canvases with filters
    canvases: async (_: any, args: any) => {
      const { folderID, isFavorite, search } = args;

      return await prisma.canvas.findMany({});
    },
  },
};
