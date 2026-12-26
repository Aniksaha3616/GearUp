import { z } from "zod";

export const gearQuerySchema = z.object({
  search: z.string().trim().max(150).optional(),

  categoryId: z.string().uuid("Invalid category ID.").optional(),

  minPrice: z.coerce.number()
    .min(0, "Minimum price cannot be negative.")
    .optional(),

  maxPrice: z.coerce.number()
    .min(0, "Maximum price cannot be negative.")
    .optional(),

  condition: z.enum([
    "NEW",
    "LIKE_NEW",
    "GOOD",
    "FAIR"
  ]).optional(),

  page: z.coerce.number()
    .int()
    .min(1)
    .default(1),

  limit: z.coerce.number()
    .int()
    .min(1)
    .max(50)
    .default(10),

  sortBy: z.enum([
    "pricePerDay",
    "createdAt",
    "name"
  ]).default("createdAt"),

  sortOrder: z.enum([
    "asc",
    "desc"
  ]).default("desc")
}).refine(
  (data) =>
    data.minPrice === undefined ||
    data.maxPrice === undefined ||
    data.minPrice <= data.maxPrice,
  {
    message: "Minimum price cannot exceed maximum price.",
    path: ["minPrice"]
  }
);

export const gearIdSchema = z.object({
  id: z.string().uuid("Invalid gear ID.")
});

export type GearQueryInput = z.infer<typeof gearQuerySchema>;
