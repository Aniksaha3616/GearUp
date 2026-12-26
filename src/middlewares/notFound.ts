import type { RequestHandler } from "express";

const notFoundHandler: RequestHandler = (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found`,
    errorDetails: null
  });
};

export default notFoundHandler;
