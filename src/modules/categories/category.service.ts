import { prisma } from "../../config/database.js";
import type {
  CreateCategoryInput,
  UpdateCategoryInput
} from "./category.validator.js";

class CategoryError extends Error {
  statusCode: number;

  constructor(message: string, statusCode: number) {
    super(message);
    this.name = "CategoryError";
    this.statusCode = statusCode;
  }
}

const generateSlug = (name: string): string =>
  name.toLowerCase().trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const createUniqueSlug = async (
  name: string,
  excludeId?: string
): Promise<string> => {
  const baseSlug = generateSlug(name);

  if (!baseSlug) {
    throw new CategoryError(
      "Category name must contain valid English characters for slug generation.",
      400
    );
  }

  let slug = baseSlug;
  let counter = 1;

  while (true) {
    const existing = await prisma.category.findUnique({
      where: { slug },
      select: { id: true }
    });

    if (!existing || existing.id === excludeId) {
      return slug;
    }

    counter++;
    slug = `${baseSlug}-${counter}`;
  }
};

export const getAllCategories = async () => {
  return prisma.category.findMany({
    where: { isActive: true },
    orderBy: { name: "asc" }
  });
};

export const getCategoryById = async (id: string) => {
  const category = await prisma.category.findFirst({
    where: { id, isActive: true }
  });

  if (!category) {
    throw new CategoryError("Category not found.", 404);
  }

  return category;
};

export const createCategory = async (
  data: CreateCategoryInput
) => {
  const existing = await prisma.category.findFirst({
    where: {
      name: {
        equals: data.name,
        mode: "insensitive"
      }
    }
  });

  if (existing) {
    throw new CategoryError(
      "A category with this name already exists.",
      409
    );
  }

  const slug = await createUniqueSlug(data.name);

  try {
    return await prisma.category.create({
      data: {
        name: data.name,
        slug,
        description: data.description ?? null,
        imageUrl: data.imageUrl || null
      }
    });
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      throw new CategoryError(
        "Category name or slug already exists.",
        409
      );
    }

    throw error;
  }
};

export const updateCategory = async (
  id: string,
  data: UpdateCategoryInput
) => {
  const category = await prisma.category.findFirst({
    where: { id, isActive: true }
  });

  if (!category) {
    throw new CategoryError("Category not found.", 404);
  }

  if (data.name) {
    const existing = await prisma.category.findFirst({
      where: {
        name: {
          equals: data.name,
          mode: "insensitive"
        },
        NOT: { id }
      }
    });

    if (existing) {
      throw new CategoryError(
        "A category with this name already exists.",
        409
      );
    }
  }

  const updatedSlug = data.name
    ? await createUniqueSlug(data.name, id)
    : category.slug;

  try {
    return await prisma.category.update({
      where: { id },
      data: {
        ...(data.name !== undefined && {
          name: data.name,
          slug: updatedSlug
        }),
        ...(data.description !== undefined && {
          description: data.description
        }),
        ...(data.imageUrl !== undefined && {
          imageUrl: data.imageUrl || null
        }),
        ...(data.isActive !== undefined && {
          isActive: data.isActive
        })
      }
    });
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      throw new CategoryError(
        "Category name or slug already exists.",
        409
      );
    }

    throw error;
  }
};

export const deleteCategory = async (id: string) => {
  const category = await prisma.category.findFirst({
    where: { id, isActive: true }
  });

  if (!category) {
    throw new CategoryError("Category not found.", 404);
  }

  return prisma.category.update({
    where: { id },
    data: { isActive: false }
  });
};

