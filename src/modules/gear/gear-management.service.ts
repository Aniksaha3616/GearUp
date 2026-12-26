import { prisma } from "../../config/database.js";

import type {
  CreateGearInput,
  UpdateGearInput
} from "./gear-management.validator.js";

class GearManagementError extends Error {
  statusCode: number;

  constructor(message: string, statusCode: number) {
    super(message);
    this.name = "GearManagementError";
    this.statusCode = statusCode;
  }
}

const generateSlug = (name: string): string =>
  name.toLowerCase().trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const createUniqueSlug = async (name: string): Promise<string> => {
  const baseSlug = generateSlug(name);

  if (!baseSlug) {
    throw new GearManagementError(
      "Gear name must contain valid English characters.",
      400
    );
  }

  let slug = baseSlug;
  let counter = 1;

  while (await prisma.gearItem.findUnique({
    where: { slug },
    select: { id: true }
  })) {
    counter++;
    slug = `${baseSlug}-${counter}`;
  }

  return slug;
};

const verifyCategory = async (categoryId: string) => {
  const category = await prisma.category.findFirst({
    where: {
      id: categoryId,
      isActive: true
    }
  });

  if (!category) {
    throw new GearManagementError(
      "Category not found or inactive.",
      400
    );
  }
};

export const createProviderGear = async (
  providerId: string,
  data: CreateGearInput
) => {
  await verifyCategory(data.categoryId);

  const slug = await createUniqueSlug(data.name);

  try {
    return await prisma.gearItem.create({
      data: {
        name: data.name,
        slug,
        description: data.description,
        brand: data.brand ?? null,
        condition: data.condition,
        pricePerDay: data.pricePerDay,
        stock: data.stock,
        location: data.location ?? null,
        providerId,
        categoryId: data.categoryId
      },
      include: {
        category: {
          select: {
            id: true,
            name: true,
            slug: true
          }
        }
      }
    });
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      throw new GearManagementError(
        "Gear slug already exists. Please try again.",
        409
      );
    }

    throw error;
  }
};

export const getProviderGear = async (providerId: string) => {
  return prisma.gearItem.findMany({
    where: {
      providerId,
      status: { not: "REMOVED" }
    },
    include: {
      category: {
        select: {
          id: true,
          name: true,
          slug: true
        }
      }
    },
    orderBy: {
      createdAt: "desc"
    }
  });
};

export const updateProviderGear = async (
  providerId: string,
  gearId: string,
  data: UpdateGearInput
) => {
  const existing = await prisma.gearItem.findFirst({
    where: {
      id: gearId,
      providerId,
      status: { not: "REMOVED" }
    }
  });

  if (!existing) {
    throw new GearManagementError(
      "Gear not found or you do not have permission to update it.",
      404
    );
  }

  if (data.categoryId) {
    await verifyCategory(data.categoryId);
  }

  const updatedSlug = data.name
    ? await createUniqueSlug(data.name)
    : existing.slug;

  try {
    return await prisma.gearItem.update({
      where: { id: gearId },
      data: {
        ...(data.name !== undefined && {
          name: data.name,
          slug: updatedSlug
        }),
        ...(data.description !== undefined && {
          description: data.description
        }),
        ...(data.brand !== undefined && {
          brand: data.brand
        }),
        ...(data.condition !== undefined && {
          condition: data.condition
        }),
        ...(data.pricePerDay !== undefined && {
          pricePerDay: data.pricePerDay
        }),
        ...(data.stock !== undefined && {
          stock: data.stock
        }),
        ...(data.location !== undefined && {
          location: data.location
        }),
        ...(data.categoryId !== undefined && {
          categoryId: data.categoryId
        }),
        ...(data.status !== undefined && {
          status: data.status
        })
      },
      include: {
        category: {
          select: {
            id: true,
            name: true,
            slug: true
          }
        }
      }
    });
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      throw new GearManagementError(
        "Gear slug already exists.",
        409
      );
    }

    throw error;
  }
};

export const removeProviderGear = async (
  providerId: string,
  gearId: string
) => {
  const existing = await prisma.gearItem.findFirst({
    where: {
      id: gearId,
      providerId,
      status: { not: "REMOVED" }
    }
  });

  if (!existing) {
    throw new GearManagementError(
      "Gear not found or you do not have permission to remove it.",
      404
    );
  }

  return prisma.gearItem.update({
    where: { id: gearId },
    data: {
      status: "REMOVED"
    }
  });
};
