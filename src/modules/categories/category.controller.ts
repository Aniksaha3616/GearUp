import type { RequestHandler } from "express";

import {
  createCategorySchema,
  updateCategorySchema,
  categoryIdSchema
} from "./category.validator.js";

import {
  getAllCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory
} from "./category.service.js";

export const getCategories: RequestHandler = async (
  _req, res, next
) => {
  try {
    const categories = await getAllCategories();

    res.status(200).json({
      success: true,
      message: "Categories retrieved successfully.",
      data: categories
    });
  } catch (error) {
    next(error);
  }
};

export const getCategory: RequestHandler = async (
  req, res, next
) => {
  try {
    const idValidation = categoryIdSchema.safeParse(req.params);

    if (!idValidation.success) {
      res.status(400).json({
        success: false,
        message: "Invalid category ID.",
        errorDetails: idValidation.error.issues
      });
      return;
    }

    const category = await getCategoryById(
      idValidation.data.id
    );

    res.status(200).json({
      success: true,
      message: "Category retrieved successfully.",
      data: category
    });
  } catch (error) {
    next(error);
  }
};

export const createCategoryHandler: RequestHandler = async (
  req, res, next
) => {
  try {
    const validation = createCategorySchema.safeParse(req.body);

    if (!validation.success) {
      res.status(400).json({
        success: false,
        message: "Category validation failed.",
        errorDetails: validation.error.issues
      });
      return;
    }

    const category = await createCategory(validation.data);

    res.status(201).json({
      success: true,
      message: "Category created successfully.",
      data: category
    });
  } catch (error) {
    next(error);
  }
};

export const updateCategoryHandler: RequestHandler = async (
  req, res, next
) => {
  try {
    const idValidation = categoryIdSchema.safeParse(req.params);

    if (!idValidation.success) {
      res.status(400).json({
        success: false,
        message: "Invalid category ID.",
        errorDetails: idValidation.error.issues
      });
      return;
    }

    const validation = updateCategorySchema.safeParse(req.body);

    if (!validation.success) {
      res.status(400).json({
        success: false,
        message: "Category update validation failed.",
        errorDetails: validation.error.issues
      });
      return;
    }

    const category = await updateCategory(
      idValidation.data.id,
      validation.data
    );

    res.status(200).json({
      success: true,
      message: "Category updated successfully.",
      data: category
    });
  } catch (error) {
    next(error);
  }
};

export const deleteCategoryHandler: RequestHandler = async (
  req, res, next
) => {
  try {
    const idValidation = categoryIdSchema.safeParse(req.params);

    if (!idValidation.success) {
      res.status(400).json({
        success: false,
        message: "Invalid category ID.",
        errorDetails: idValidation.error.issues
      });
      return;
    }

    await deleteCategory(idValidation.data.id);

    res.status(200).json({
      success: true,
      message: "Category deactivated successfully.",
      data: null
    });
  } catch (error) {
    next(error);
  }
};
