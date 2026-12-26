import type { RequestHandler } from "express";

import {
  createRental,
  checkGearAvailability,
  getCustomerRentals,
  getRentalById,
  cancelCustomerRental
} from "./rental.service.js";

import {
  createRentalSchema,
  rentalIdSchema
} from "./rental.validator.js";

export const createRentalHandler: RequestHandler = async (
  req,
  res,
  next
) => {
  try {
    const validation = createRentalSchema.safeParse(req.body);

    if (!validation.success) {
      res.status(400).json({
        success: false,
        message: "Rental booking validation failed.",
        errorDetails: validation.error.issues
      });
      return;
    }

    const rental = await createRental(
      req.user!.id,
      validation.data
    );

    res.status(201).json({
      success: true,
      message: "Rental booking created successfully.",
      data: rental
    });
  } catch (error) {
    next(error);
  }
};

export const checkAvailabilityHandler: RequestHandler = async (
  req,
  res,
  next
) => {
  try {
    const validation = createRentalSchema.safeParse(req.body);

    if (!validation.success) {
      res.status(400).json({
        success: false,
        message: "Availability request validation failed.",
        errorDetails: validation.error.issues
      });
      return;
    }

    const { startDate, endDate, items } = validation.data;

    const results = [];

    for (const item of items) {
      const availability = await checkGearAvailability(
        item.gearItemId,
        item.quantity,
        startDate,
        endDate
      );

      results.push(availability);
    }

    res.status(200).json({
      success: true,
      message: "Gear availability checked successfully.",
      data: {
        items: results,
        allAvailable: results.every(
          item => item.isAvailable
        )
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getCustomerRentalsHandler: RequestHandler = async (
  req,
  res,
  next
) => {
  try {
    const rentals = await getCustomerRentals(req.user!.id);

    res.status(200).json({
      success: true,
      message: "Rental history retrieved successfully.",
      data: rentals
    });
  } catch (error) {
    next(error);
  }
};

export const getRentalByIdHandler: RequestHandler = async (
  req,
  res,
  next
) => {
  try {
    const validation = rentalIdSchema.safeParse(req.params);

    if (!validation.success) {
      res.status(400).json({
        success: false,
        message: "Invalid rental order ID.",
        errorDetails: validation.error.issues
      });
      return;
    }

    const rental = await getRentalById(
      req.user!.id,
      validation.data.id
    );

    res.status(200).json({
      success: true,
      message: "Rental details retrieved successfully.",
      data: rental
    });
  } catch (error) {
    next(error);
  }
};


export const cancelCustomerRentalHandler: RequestHandler = async (
  req,
  res,
  next
) => {
  try {
    const validation = rentalIdSchema.safeParse(req.params);

    if (!validation.success) {
      res.status(400).json({
        success: false,
        message: "Invalid rental order ID.",
        errorDetails: validation.error.issues
      });
      return;
    }

    const rental = await cancelCustomerRental(
      req.user!.id,
      validation.data.id
    );

    res.status(200).json({
      success: true,
      message: "Rental booking cancelled successfully.",
      data: rental
    });
  } catch (error) {
    next(error);
  }
};
