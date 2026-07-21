import biometricService from '../services/biometricService.js';
import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';

/**
 * POST /api/biometric/punch
 * Receives a raw punch payload from ANY biometric device,
 * routes it to the correct CRM based on SerialNo, forwards it,
 * and returns the result.
 */
export const receivePunch = asyncHandler(async (req, res) => {
  const result = await biometricService.routeAndForwardPunch(req.body);

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Punch received and forwarded successfully',
    data: result,
  });
});
