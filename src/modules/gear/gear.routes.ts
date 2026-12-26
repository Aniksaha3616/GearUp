import { Router } from "express";

import {
  getAllGearHandler,
  getGearByIdHandler
} from "./gear.controller.js";

const router = Router();

// Get all available gear with search and filters
router.get("/", getAllGearHandler);

// Get individual gear details
router.get("/:id", getGearByIdHandler);

export default router;
