import type { RequestHandler } from "express";

import {
  getAllGear,
  getGearById
} from "./gear.service.js";

import {
  gearQuerySchema,
  gearIdSchema
} from "./gear.validator.js";

export const getAllGearHandler: RequestHandler = async (
  req,
  res,
  next
) => {
  try {
    const validation = gearQuerySchema.safeParse(req.query);

    if (!validation.success) {
      res.status(400).json({
        success: false,
        message: "Gear query validation failed.",
        errorDetails: validation.error.issues
      });
      return;
    }

    const result = await getAllGear(validation.data);

    res.status(200).json({
      success: true,
      message: "Gear items retrieved successfully.",
      data: result.gear,
      pagination: result.pagination
    });
  } catch (error) {
    next(error);
  }
};

export const getGearByIdHandler: RequestHandler = async (
  req,
  res,
  next
) => {
  try {
    const validation = gearIdSchema.safeParse(req.params);

    if (!validation.success) {
      res.status(400).json({
        success: false,
        message: "Invalid gear ID.",
        errorDetails: validation.error.issues
      });
      return;
    }

    const gear = await getGearById(validation.data.id);

    res.status(200).json({
      success: true,
      message: "Gear details retrieved successfully.",
      data: gear
    });
  } catch (error) {
    next(error);
  }
};
