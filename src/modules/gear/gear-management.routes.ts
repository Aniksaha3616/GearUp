import { Router } from "express";

import { requireProvider } from "../../middlewares/role.middleware.js";

import {
  createProviderGearHandler,
  getProviderGearHandler,
  updateProviderGearHandler,
  removeProviderGearHandler
} from "./gear-management.controller.js";

const router = Router();

// All routes require an authenticated provider.
router.use(...requireProvider);

// Create a gear listing.
router.post("/", createProviderGearHandler);

// Get provider's own gear listings.
router.get("/my-listings", getProviderGearHandler);

// Update an existing listing.
router.patch("/:id", updateProviderGearHandler);

// Soft-delete a listing.
router.delete("/:id", removeProviderGearHandler);

export default router;
