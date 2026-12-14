export function notFound(req, res) {
  res.status(404).json({ message: "The requested endpoint was not found." });
}

export function errorHandler(error, req, res, next) {
  console.error(error);
  if (res.headersSent) return next(error);
  const status = error.statusCode || (
    error.name === "ValidationError" || error.name === "CastError" ? 400 :
    error.code === 11000 ? 409 : 500
  );
  res.status(status).json({
    message: status === 500 ? "An unexpected server error occurred." : error.message
  });
}

export function fail(message, statusCode = 400) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}
