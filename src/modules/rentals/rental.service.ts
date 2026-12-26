import { Prisma } from "../../generated/prisma/client.js";
import { prisma } from "../../config/database.js";

import type {
  CreateRentalInput
} from "./rental.validator.js";

class RentalError extends Error {
  statusCode: number;

  constructor(message: string, statusCode: number) {
    super(message);
    this.name = "RentalError";
    this.statusCode = statusCode;
  }
}

const ACTIVE_BOOKING_STATUSES = [
  "PLACED",
  "CONFIRMED",
  "PAID",
  "PICKED_UP"
] as const;

const calculateRentalDays = (
  startDate: Date,
  endDate: Date
): number => {
  const start = Date.UTC(
    startDate.getUTCFullYear(),
    startDate.getUTCMonth(),
    startDate.getUTCDate()
  );

  const end = Date.UTC(
    endDate.getUTCFullYear(),
    endDate.getUTCMonth(),
    endDate.getUTCDate()
  );

  return Math.round((end - start) / 86400000);
};

export const checkGearAvailability = async (
  gearItemId: string,
  quantity: number,
  startDate: Date,
  endDate: Date
) => {
  return prisma.$transaction(async (tx) => {
    await tx.$queryRaw`
      SELECT id
      FROM "GearItem"
      WHERE id = ${gearItemId}::uuid
      FOR UPDATE
    `;

    const gear = await tx.gearItem.findUnique({
      where: { id: gearItemId }
    });

    if (
      !gear ||
      gear.status !== "AVAILABLE" ||
      gear.stock <= 0
    ) {
      throw new RentalError(
        "Gear item is unavailable.",
        404
      );
    }

    const overlappingItems =
      await tx.rentalOrderItem.findMany({
        where: {
          gearItemId,
          rentalOrder: {
            status: {
              in: [...ACTIVE_BOOKING_STATUSES]
            },
            startDate: { lt: endDate },
            endDate: { gt: startDate }
          }
        },
        select: {
          quantity: true
        }
      });

    const bookedQuantity = overlappingItems.reduce(
      (total, item) => total + item.quantity,
      0
    );

    const availableQuantity = Math.max(
      0,
      gear.stock - bookedQuantity
    );

    return {
      gearItemId,
      stock: gear.stock,
      bookedQuantity,
      availableQuantity,
      requestedQuantity: quantity,
      isAvailable: availableQuantity >= quantity
    };
  });
};

export const createRental = async (
  customerId: string,
  input: CreateRentalInput
) => {
  const totalDays = calculateRentalDays(
    input.startDate,
    input.endDate
  );

  if (totalDays < 1 || totalDays > 365) {
    throw new RentalError(
      "Rental duration must be between 1 and 365 days.",
      400
    );
  }

  return prisma.$transaction(
    async (tx) => {
      const sortedItems = [...input.items].sort(
        (a, b) => a.gearItemId.localeCompare(b.gearItemId)
      );

      const gearItems = [];

      for (const item of sortedItems) {
        await tx.$queryRaw`
          SELECT id
          FROM "GearItem"
          WHERE id = ${item.gearItemId}::uuid
          FOR UPDATE
        `;

        const gear = await tx.gearItem.findUnique({
          where: {
            id: item.gearItemId
          },
          include: {
            category: {
              select: {
                isActive: true
              }
            },
            provider: {
              select: {
                status: true
              }
            }
          }
        });

        if (
          !gear ||
          gear.status !== "AVAILABLE" ||
          gear.stock <= 0 ||
          !gear.category.isActive ||
          gear.provider.status !== "ACTIVE"
        ) {
          throw new RentalError(
            "One or more gear items are unavailable.",
            400
          );
        }

        const overlappingItems =
          await tx.rentalOrderItem.findMany({
            where: {
              gearItemId: item.gearItemId,
              rentalOrder: {
                status: {
                  in: [...ACTIVE_BOOKING_STATUSES]
                },
                startDate: {
                  lt: input.endDate
                },
                endDate: {
                  gt: input.startDate
                }
              }
            },
            select: {
              quantity: true
            }
          });

        const bookedQuantity = overlappingItems.reduce(
          (total, booked) => total + booked.quantity,
          0
        );

        const availableQuantity =
          gear.stock - bookedQuantity;

        if (availableQuantity < item.quantity) {
          throw new RentalError(
            `Insufficient availability for ${gear.name}. Available: ${Math.max(0, availableQuantity)}.`,
            409
          );
        }

        gearItems.push({
          gear,
          quantity: item.quantity
        });
      }

      const orderItems = gearItems.map(
        ({ gear, quantity }) => {
          const pricePerDay = new Prisma.Decimal(
            gear.pricePerDay
          );

          const totalItemPrice = pricePerDay
            .mul(quantity)
            .mul(totalDays);

          return {
            gearItemId: gear.id,
            quantity,
            pricePerDay,
            totalItemPrice
          };
        }
      );

      const totalPrice = orderItems.reduce(
        (total, item) =>
          total.add(item.totalItemPrice),
        new Prisma.Decimal(0)
      );

      const rental = await tx.rentalOrder.create({
        data: {
          customerId,
          startDate: input.startDate,
          endDate: input.endDate,
          totalDays,
          totalPrice,
          status: "PLACED",
          items: {
            create: orderItems
          }
        },
        include: {
          items: {
            include: {
              gearItem: {
                select: {
                  id: true,
                  name: true,
                  slug: true
                }
              }
            }
          }
        }
      });

      return rental;
    },
    {
      isolationLevel: Prisma.TransactionIsolationLevel.ReadCommitted,
      maxWait: 10000,
      timeout: 20000
    }
  );
};

export const getCustomerRentals = async (
  customerId: string
) => {
  return prisma.rentalOrder.findMany({
    where: {
      customerId
    },
    include: {
      items: {
        include: {
          gearItem: {
            select: {
              id: true,
              name: true,
              slug: true
            }
          }
        }
      },
      payments: {
        select: {
          id: true,
          status: true,
          amount: true,
          currency: true
        }
      }
    },
    orderBy: {
      createdAt: "desc"
    }
  });
};

export const getRentalById = async (
  customerId: string,
  rentalId: string
) => {
  const rental = await prisma.rentalOrder.findFirst({
    where: {
      id: rentalId,
      customerId
    },
    include: {
      items: {
        include: {
          gearItem: {
            select: {
              id: true,
              name: true,
              slug: true
            }
          }
        }
      },
      payments: true
    }
  });

  if (!rental) {
    throw new RentalError(
      "Rental booking not found.",
      404
    );
  }

  return rental;
};



// CUSTOMER RENTAL CANCELLATION
export const cancelCustomerRental = async (
  customerId: string,
  rentalId: string
) => {
  return prisma.$transaction(
    async (tx) => {

      // Lock the rental row to prevent concurrent state changes.
      await tx.$queryRaw`
        SELECT id
        FROM "RentalOrder"
        WHERE id = ${rentalId}::uuid
          AND "customerId" = ${customerId}::uuid
        FOR UPDATE
      `;

      const rental = await tx.rentalOrder.findFirst({
        where: {
          id: rentalId,
          customerId
        },
        include: {
          items: {
            include: {
              gearItem: {
                select: {
                  id: true,
                  name: true
                }
              }
            }
          }
        }
      });

      if (!rental) {
        throw new RentalError(
          "Rental booking not found.",
          404
        );
      }

      if (
        rental.status !== "PLACED" &&
        rental.status !== "CONFIRMED"
      ) {
        throw new RentalError(
          "This rental cannot be cancelled in its current status.",
          409
        );
      }

      const cancelled = await tx.rentalOrder.update({
        where: {
          id: rentalId
        },
        data: {
          status: "CANCELLED"
        },
        include: {
          items: {
            include: {
              gearItem: {
                select: {
                  id: true,
                  name: true,
                  slug: true
                }
              }
            }
          }
        }
      });

      return cancelled;
    },
    {
      isolationLevel: Prisma.TransactionIsolationLevel.ReadCommitted,
      maxWait: 10000,
      timeout: 20000
    }
  );
};
