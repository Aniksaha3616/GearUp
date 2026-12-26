import type { RequestHandler } from "express";
import jwt from "jsonwebtoken";
import { prisma } from "../config/database.js";
import type { UserRole } from "../generated/prisma/enums.js";

interface TokenPayload {
  id: string;
  email: string;
  role: UserRole;
}

export const authenticate: RequestHandler = async (req, res, next) => {
  try {
    const authorization = req.headers.authorization;

    if (!authorization?.startsWith("Bearer ")) {
      res.status(401).json({
        success: false,
        message: "Authentication token is required",
        errorDetails: null
      });
      return;
    }

    const token = authorization.substring(7);
    const secret = process.env.JWT_SECRET;

    if (!secret) {
      throw new Error("JWT_SECRET is not configured");
    }

    const decoded = jwt.verify(token, secret) as TokenPayload;

    if (!decoded.id || !decoded.email || !decoded.role) {
      res.status(401).json({
        success: false,
        message: "Invalid authentication token",
        errorDetails: null
      });
      return;
    }

    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
      select: {
        id: true,
        email: true,
        role: true,
        status: true
      }
    });

    if (!user || user.status !== "ACTIVE" ||
        user.email !== decoded.email || user.role !== decoded.role) {
      res.status(401).json({
        success: false,
        message: "User is unavailable or token is invalid",
        errorDetails: null
      });
      return;
    }

    req.user = {
      id: user.id,
      email: user.email,
      role: user.role
    };

    next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError ||
        error instanceof jwt.TokenExpiredError) {
      res.status(401).json({
        success: false,
        message: "Invalid or expired authentication token",
        errorDetails: null
      });
      return;
    }

    next(error);
  }
};

export const authorize = (...roles: UserRole[]): RequestHandler => {
  return (req, res, next) => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Authentication required",
        errorDetails: null
      });
      return;
    }

    if (!roles.includes(req.user.role)) {
      res.status(403).json({
        success: false,
        message: "You do not have permission to access this resource",
        errorDetails: null
      });
      return;
    }

    next();
  };
};

