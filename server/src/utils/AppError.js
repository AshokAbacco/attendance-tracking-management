// Custom error class so the error middleware can distinguish
// "expected" operational errors (device not found, endpoint inactive, etc.)
// from unexpected bugs/crashes.

class AppError extends Error {
  constructor(message, statusCode = 500, errorCode = 'INTERNAL_ERROR') {
    super(message);
    this.statusCode = statusCode;
    this.errorCode = errorCode;
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

export default AppError;
