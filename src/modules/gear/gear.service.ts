import { prisma } from "../../config/database.js";
import type { GearQueryInput } from "./gear.validator.js";

class GearError extends Error {
  statusCode: number;

  constructor(message: string, statusCode: number) {
    super(message);
    this.name = "GearError";
    this.statusCode = statusCode;
  }
}

export const getAllGear = async (query: GearQueryInput) => {
  const {
    search,
    categoryId,
    minPrice,
    maxPrice,
    condition,
    page,
    limit,
    sortBy,
    sortOrder
  } = query;

  const where = {
    status: "AVAILABLE" as const,
    stock: { gt: 0 },
    category: { isActive: true },
    provider: { status: "ACTIVE" as const },
    ...(categoryId && { categoryId }),
    ...(condition && { condition }),
    ...((minPrice !== undefined || maxPrice !== undefined) && {
      pricePerDay: {
        ...(minPrice !== undefined && { gte: minPrice }),
        ...(maxPrice !== undefined && { lte: maxPrice })
      }
    }),
    ...(search && {
      OR: [
        {
          name: {
            contains: search,
            mode: "insensitive" as const
          }
        },
        {
          brand: {
            contains: search,
            mode: "insensitive" as const
          }
        },
        {
          description: {
            contains: search,
            mode: "insensitive" as const
          }
        }
      ]
    })
  };

  const [gear, total] = await prisma.$transaction([
    prisma.gearItem.findMany({
      where,
      include: {
        category: {
          select: {
            id: true,
            name: true,
            slug: true
          }
        },
        provider: {
          select: {
            id: true,
            name: true
          }
        }
      },
      orderBy: {
        [sortBy]: sortOrder
      },
      skip: (page - 1) * limit,
      take: limit
    }),

    prisma.gearItem.count({ where })
  ]);

  return {
    gear,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      hasNextPage: page * limit < total,
      hasPreviousPage: page > 1
    }
  };
};

export const getGearById = async (id: string) => {
  const gear = await prisma.gearItem.findFirst({
    where: {
      id,
      status: "AVAILABLE",
      stock: { gt: 0 },
      category: { isActive: true },
      provider: { status: "ACTIVE" }
    },
    include: {
      category: {
        select: {
          id: true,
          name: true,
          slug: true,
          description: true
        }
      },
      provider: {
        select: {
          id: true,
          name: true
        }
      },
      reviews: {
        select: {
          id: true,
          rating: true,
          comment: true,
          createdAt: true
        },
        orderBy: {
          createdAt: "desc"
        },
        take: 10
      }
    }
  });

  if (!gear) {
    throw new GearError("Gear item not found or unavailable.", 404);
  }

  return gear;
};
