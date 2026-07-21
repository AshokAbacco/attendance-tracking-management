import AppError from '../utils/AppError.js';

/**
 * Very light validation for the incoming punch payload.
 * We deliberately do NOT enforce a strict schema here, because the
 * gateway must accept whatever fields the biometric software sends
 * and forward them unchanged. We only guard against completely
 * empty/invalid request bodies before they reach the service layer.
 */
export const validatePunchPayload = (req, res, next) => {
  const body = req.body;

  if (!body || typeof body !== 'object' || Array.isArray(body) || Object.keys(body).length === 0) {
    return next(new AppError('Request body must be a non-empty JSON object', 400, 'INVALID_PAYLOAD'));
  }

  next();
};
