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
    typeof err.statusCode === "number" &&
    err.statusCode >= 400 &&
    err.statusCode <= 599
      ? err.statusCode
      : typeof err.status === "number" &&
          err.status >= 400 &&
          err.status <= 599
        ? err.status
        : 500;

  const message =
    statusCode >= 500
      ? "Internal server error"
      : err.message || "Request failed";

  res.status(statusCode).json({
    success: false,
    message,
    errorDetails: null
  });
};

export default errorHandler;
