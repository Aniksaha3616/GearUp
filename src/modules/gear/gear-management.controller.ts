import type { RequestHandler } from "express";

import {
  createProviderGear,
  getProviderGear,
  updateProviderGear,
  removeProviderGear
} from "./gear-management.service.js";

import {
  createGearSchema,
  updateGearSchema,
  gearManagementIdSchema
} from "./gear-management.validator.js";

export const createProviderGearHandler: RequestHandler = async (
  req,
  res,
  next
) => {
  try {
    const validation = createGearSchema.safeParse(req.body);

    if (!validation.success) {
      res.status(400).json({
        success: false,
        message: "Gear creation validation failed.",
        errorDetails: validation.error.issues
      });
      return;
    }

    const providerId = req.user!.id;

    const gear = await createProviderGear(
      providerId,
      validation.data
    );

    res.status(201).json({
      success: true,
      message: "Gear listing created successfully.",
      data: gear
    });
  } catch (error) {
    next(error);
  }
};

export const getProviderGearHandler: RequestHandler = async (
  req,
  res,
  next
) => {
  try {
    const gear = await getProviderGear(req.user!.id);

    res.status(200).json({
      success: true,
      message: "Your gear listings retrieved successfully.",
      data: gear
    });
  } catch (error) {
    next(error);
  }
};

export const updateProviderGearHandler: RequestHandler = async (
  req,
  res,
  next
) => {
  try {
    const idValidation = gearManagementIdSchema.safeParse(req.params);

    if (!idValidation.success) {
      res.status(400).json({
        success: false,
        message: "Invalid gear ID.",
        errorDetails: idValidation.error.issues
      });
      return;
    }

    const bodyValidation = updateGearSchema.safeParse(req.body);

    if (!bodyValidation.success) {
      res.status(400).json({
        success: false,
        message: "Gear update validation failed.",
        errorDetails: bodyValidation.error.issues
      });
      return;
    }

    const gear = await updateProviderGear(
      req.user!.id,
      idValidation.data.id,
      bodyValidation.data
    );

    res.status(200).json({
      success: true,
      message: "Gear listing updated successfully.",
      data: gear
    });
  } catch (error) {
    next(error);
  }
};

export const removeProviderGearHandler: RequestHandler = async (
  req,
  res,
  next
) => {
  try {
    const validation = gearManagementIdSchema.safeParse(req.params);

    if (!validation.success) {
      res.status(400).json({
        success: false,
        message: "Invalid gear ID.",
        errorDetails: validation.error.issues
      });
      return;
    }

    await removeProviderGear(
      req.user!.id,
      validation.data.id
    );

    res.status(200).json({
      success: true,
      message: "Gear listing removed successfully.",
      data: null
    });
  } catch (error) {
    next(error);
  }
};
