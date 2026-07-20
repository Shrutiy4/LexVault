// 404 handler — catches any request that didn't match a route above it.
// Must be registered in server.js AFTER all real routes.
const notFound = (req, res, next) => {
  const error = new Error(`Not Found - ${req.originalUrl}`);
  res.status(404);
  next(error);
};

// Centralized error handler — catches errors thrown/passed via next(error)
// from anywhere in the app (including asyncHandler-wrapped controllers).
// Must be the LAST piece of middleware registered in server.js.
const errorHandler = (err, req, res, next) => {
  // If a controller threw without explicitly setting a status code first,
  // res.statusCode will still be 200 — treat that case as a 500.
  let statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  let message = err.message;

  // Mongoose "CastError" happens when an invalid ObjectId is passed in a
  // route param (e.g. /api/documents/not-a-real-id) — surface it as a 404
  // instead of a raw 500 stack trace.
  if (err.name === 'CastError' && err.kind === 'ObjectId') {
    statusCode = 404;
    message = 'Resource not found';
  }

  res.status(statusCode).json({
    message,
    stack: process.env.NODE_ENV === 'production' ? null : err.stack,
  });
};

export { notFound, errorHandler };
