import AppError from '../utils/AppError.js';
import { sendError } from '../utils/apiResponse.js';
import { logger } from '../utils/logger.js';

/**
 * Centralized error handler. Every controller uses asyncHandler,
 * which forwards thrown errors here via next(err) — so this is the
 * ONLY place that decides the final error response shape.
 */
// eslint-disable-next-line no-unused-vars
export const errorMiddleware = (err, req, res, next) => {
  // Known, expected errors (device not found, endpoint inactive, etc.)
  if (err instanceof AppError) {
    logger.warn(`Handled error: ${err.message}`, { errorCode: err.errorCode });
    return sendError(res, {
      statusCode: err.statusCode,
      message: err.message,
      errorCode: err.errorCode,
    });
  }

  // Prisma "record not found" style errors that slipped through
  if (err.code === 'P2025') {
    return sendError(res, {
      statusCode: 404,
      message: 'Requested record was not found',
      errorCode: 'NOT_FOUND',
    });
  }

  // Prisma unique constraint violations
  if (err.code === 'P2002') {
    return sendError(res, {
      statusCode: 409,
      message: `Duplicate value for field(s): ${err.meta?.target ?? 'unknown'}`,
      errorCode: 'DUPLICATE_ENTRY',
    });
  }

  // Anything unexpected — log full details, but don't leak internals to the client
  logger.error('Unhandled error', { message: err.message, stack: err.stack });

  return sendError(res, {
    statusCode: 500,
    message: 'Internal server error',
    errorCode: 'INTERNAL_ERROR',
  });
};

export const notFoundMiddleware = (req, res) => {
  return sendError(res, {
    statusCode: 404,
    message: `Route ${req.method} ${req.originalUrl} not found`,
    errorCode: 'ROUTE_NOT_FOUND',
  });
};
