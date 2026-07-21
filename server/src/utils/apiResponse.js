// Keeps every API response in the same shape, so consumers
// (admin UI, Postman, monitoring scripts) can rely on a consistent contract.

export const sendSuccess = (res, { statusCode = 200, message = 'Success', data = null }) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
};

export const sendError = (res, { statusCode = 500, message = 'Something went wrong', errorCode = 'INTERNAL_ERROR' }) => {
  return res.status(statusCode).json({
    success: false,
    message,
    errorCode,
  });
};
