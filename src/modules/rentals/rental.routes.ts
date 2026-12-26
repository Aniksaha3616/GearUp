import { Router } from "express";

import { authenticate } from "../../middlewares/auth.middleware.js";
import { requireCustomer } from "../../middlewares/role.middleware.js";

import {
  createRentalHandler,
  checkAvailabilityHandler,
  getCustomerRentalsHandler,
  getRentalByIdHandler,
  cancelCustomerRentalHandler
} from "./rental.controller.js";

const router = Router();

// All rental operations require an authenticated customer.
router.use(authenticate, ...requireCustomer);

// Check gear availability before booking.
router.post("/availability", checkAvailabilityHandler);

// Create rental booking.
router.post("/", createRentalHandler);

// Get customer's rental history.
router.get("/my-rentals", getCustomerRentalsHandler);

// Cancel an eligible rental booking.
router.post("/:id/cancel", cancelCustomerRentalHandler);

// Get individual rental details.
router.get("/:id", getRentalByIdHandler);

export default router;

