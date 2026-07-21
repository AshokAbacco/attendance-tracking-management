import deviceService from '../services/deviceService.js';
import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';

export const getAllDevices = asyncHandler(async (req, res) => {
  const devices = await deviceService.getAll();
  return sendSuccess(res, { data: devices });
});

export const getDeviceById = asyncHandler(async (req, res) => {
  const device = await deviceService.getById(req.params.id);
  return sendSuccess(res, { data: device });
});

export const createDevice = asyncHandler(async (req, res) => {
  const device = await deviceService.create(req.body);
  return sendSuccess(res, {
    statusCode: 201,
    message: 'Device created successfully',
    data: device,
  });
});

export const updateDevice = asyncHandler(async (req, res) => {
  const device = await deviceService.update(req.params.id, req.body);
  return sendSuccess(res, { message: 'Device updated successfully', data: device });
});

export const deleteDevice = asyncHandler(async (req, res) => {
  await deviceService.delete(req.params.id);
  return sendSuccess(res, { message: 'Device deleted successfully' });
});
