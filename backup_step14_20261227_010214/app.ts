
import express, { type Application } from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";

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

export default app;
