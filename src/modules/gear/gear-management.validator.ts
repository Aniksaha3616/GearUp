import { z } from "zod";

export const createGearSchema = z.object({
  name: z.string()
    .trim()
    .min(3, "Gear name must contain at least 3 characters.")
    .max(150),

  description: z.string()
    .trim()
    .min(10, "Description must contain at least 10 characters."),

  brand: z.string()
    .trim()
    .max(100)
    .optional(),

  condition: z.enum([
    "NEW",
    "LIKE_NEW",
    "GOOD",
    "FAIR"
  ]).default("GOOD"),

  pricePerDay: z.coerce.number()
    .positive("Daily rental price must be greater than zero.")
    .max(99999999.99),

  stock: z.coerce.number()
    .int()
    .min(1, "Stock must be at least 1.")
    .max(10000),

  location: z.string()
    .trim()
    .max(255)
    .optional(),

  categoryId: z.string()
    .uuid("Invalid category ID.")
});

export const updateGearSchema = z.object({
  name: z.string()
    .trim()
    .min(3)
    .max(150)
    .optional(),

  description: z.string()
    .trim()
    .min(10)
    .optional(),

  brand: z.string()
    .trim()
    .max(100)
    .nullable()
    .optional(),

  condition: z.enum([
    "NEW",
    "LIKE_NEW",
    "GOOD",
    "FAIR"
  ]).optional(),

  pricePerDay: z.coerce.number()
    .positive()
    .max(99999999.99)
    .optional(),

  stock: z.coerce.number()
    .int()
    .min(0)
    .max(10000)
    .optional(),

  location: z.string()
    .trim()
    .max(255)
    .nullable()
    .optional(),

  categoryId: z.string()
    .uuid()
    .optional(),

  status: z.enum([
    "AVAILABLE",
    "UNAVAILABLE",
    "MAINTENANCE"
  ]).optional()
}).refine(
  (data) => Object.keys(data).length > 0,
  "At least one field must be provided."
);

export const gearManagementIdSchema = z.object({
  id: z.string().uuid("Invalid gear ID.")
});

export type CreateGearInput = z.infer<typeof createGearSchema>;
export type UpdateGearInput = z.infer<typeof updateGearSchema>;
