import type { RequestHandler } from "express";
import type { UserRole } from "../generated/prisma/enums.js";
import {
  authenticate,
  authorize
} from "./auth.middleware.js";

export const requireCustomer: RequestHandler[] = [
  authenticate,
  authorize("CUSTOMER")
];

export const requireProvider: RequestHandler[] = [
  authenticate,
  authorize("PROVIDER")
];

export const requireAdmin: RequestHandler[] = [
  authenticate,
  authorize("ADMIN")
];

export const requireAnyRole = (
  ...roles: UserRole[]
): RequestHandler[] => [
  authenticate,
  authorize(...roles)
];
