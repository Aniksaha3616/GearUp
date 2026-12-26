import { Router } from "express";

import {
  requireCustomer,
  requireProvider,
  requireAdmin
} from "../../middlewares/role.middleware.js";

const router = Router();

router.get("/customer", ...requireCustomer, (req, res) => {
  res.status(200).json({
    success: true,
    message: "Customer access authorized",
    data: { user: req.user }
  });
});

router.get("/provider", ...requireProvider, (req, res) => {
  res.status(200).json({
    success: true,
    message: "Provider access authorized",
    data: { user: req.user }
  });
});

router.get("/admin", ...requireAdmin, (req, res) => {
  res.status(200).json({
    success: true,
    message: "Admin access authorized",
    data: { user: req.user }
  });
});

export default router;
