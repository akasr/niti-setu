// server/middleware/errorHandler.js
// Global Express error handler — catches any unhandled errors from routes.

export function errorHandler(err, req, res, next) {
  console.error("❌ Server error:", err.stack || err.message);

  const status  = err.status || 500;
  const message = err.message || "Internal server error";

  res.status(status).json({
    error:   message,
    ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
  });
}

// Async route wrapper — catches promise rejections without try/catch everywhere
export function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}
