import express, { type Application } from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";

import authRoutes from "./modules/auth/auth.routes.js";
import roleRoutes from "./modules/auth/role.routes.js";
import categoryRoutes from "./modules/categories/category.routes.js";
import gearRoutes from "./modules/gear/gear.routes.js";
import gearManagementRoutes from "./modules/gear/gear-management.routes.js";

import notFoundHandler from "./middlewares/notFound.js";
import errorHandler from "./middlewares/errorHandler.js";

const app: Application = express();

app.use(helmet());
app.use(cors());
app.use(morgan("dev"));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/api/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "GearUp API is running successfully",
    data: {
      project: "GearUp",
      version: "1.0.0",
      environment: process.env.NODE_ENV || "development"
    }
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/access", roleRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/gear", gearRoutes);
app.use("/api/provider/gear", gearManagementRoutes);

// Error handlers must always remain last.
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
