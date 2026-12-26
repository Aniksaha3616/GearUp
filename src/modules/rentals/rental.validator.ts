import { z } from "zod";

const startOfUtcDay = (date: Date): Date =>
  new Date(Date.UTC(
    date.getUTCFullYear(),
    date.getUTCMonth(),
    date.getUTCDate()
  ));

export const createRentalSchema = z.object({
  startDate: z.coerce.date(),
  endDate: z.coerce.date(),

  items: z.array(
    z.object({
      gearItemId: z.string().uuid("Invalid gear ID."),
      quantity: z.coerce.number()
        .int()
        .min(1)
        .max(1000)
    }).strict()
  )
    .min(1, "At least one gear item is required.")
    .max(20, "Maximum 20 different gear items per booking.")
}).strict().superRefine((data, ctx) => {
  const today = startOfUtcDay(new Date());
  const start = startOfUtcDay(data.startDate);
  const end = startOfUtcDay(data.endDate);

  if (start < today) {
    ctx.addIssue({
      code: "custom",
      message: "Rental start date cannot be in the past.",
      path: ["startDate"]
    });
  }

  if (end <= start) {
    ctx.addIssue({
      code: "custom",
      message: "End date must be after start date.",
      path: ["endDate"]
    });
  }

  const rentalDays = Math.round(
    (end.getTime() - start.getTime()) / 86400000
  );

  if (rentalDays > 365) {
    ctx.addIssue({
      code: "custom",
      message: "Maximum rental duration is 365 days.",
      path: ["endDate"]
    });
  }

  const seen = new Set<string>();

  data.items.forEach((item, index) => {
    if (seen.has(item.gearItemId)) {
      ctx.addIssue({
        code: "custom",
        message: "Duplicate gear items are not allowed.",
        path: ["items", index, "gearItemId"]
      });
    }

    seen.add(item.gearItemId);
  });
});

export const rentalIdSchema = z.object({
  id: z.string().uuid("Invalid rental order ID.")
});

export type CreateRentalInput = z.infer<
  typeof createRentalSchema
>;
