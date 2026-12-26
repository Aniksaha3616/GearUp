import { Router } from "express";

import {
  getCategories,
  getCategory,
  createCategoryHandler,
  updateCategoryHandler,
  deleteCategoryHandler
} from "./category.controller.js";

import { requireAdmin } from "../../middlewares/role.middleware.js";

const router = Router();

// Public routes
router.get("/", getCategories);
router.get("/:id", getCategory);

// Admin-only routes
router.post("/", ...requireAdmin, createCategoryHandler);
router.patch("/:id", ...requireAdmin, updateCategoryHandler);
router.delete("/:id", ...requireAdmin, deleteCategoryHandler);

export default router;
