import z from "zod";

export const FolderSchema = z.object({
  name: z.string().min(1, { message: "Folder name is required" }),
  color: z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/, { message: "Color must be a valid hex code" })
    .optional()
    .default("#FBBF24"),
});
