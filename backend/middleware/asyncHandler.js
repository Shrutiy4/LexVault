// Wraps async route handlers so rejected promises are forwarded to Express's
// error-handling middleware (errorMiddleware.js) instead of crashing the
// request or requiring try/catch in every single controller function.
const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

export default asyncHandler;
