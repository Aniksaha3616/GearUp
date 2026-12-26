import type { ErrorRequestHandler } from "express";

const errorHandler: ErrorRequestHandler = (
  error: unknown,
  _req,
  res,
  _next
) => {
  const err = error as Error & {
    status?: number;
    statusCode?: number;
  };

  const statusCode =
    typeof err.statusCode === "number"
      ? err.statusCode
      : typeof err.status === "number"
        ? err.status
        : 500;

  const message =
    statusCode >= 500
      ? "Internal server error"
      : err.message || "Request failed";

  const errorDetails =
    process.env.NODE_ENV === "development"
      ? {
          name: err.name || "Error",
          stack: err.stack || null
        }
      : null;

  res.status(statusCode).json({
    success: false,
    message,
    errorDetails
  });
};

export default errorHandler;
