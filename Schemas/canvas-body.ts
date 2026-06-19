import z from "zod";

const objectId = z
  .string()
  .regex(/^[a-f\d]{24}$/i, { message: "Invalid ObjectId" });

export const BodySchema = z.object({
  title: z.string().default("Untitled Canvas"),
  content: z.string().min(1, { message: "Content is required" }),
  thumbnail: z
    .string()
    .optional()
    .transform((v) => (v === "" ? undefined : v)),
  isFavorite: z.boolean().default(false),
  folderId: objectId.optional(),
});
