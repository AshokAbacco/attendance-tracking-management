import endpointService from '../services/endpointService.js';
import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';

export const getAllEndpoints = asyncHandler(async (req, res) => {
  const endpoints = await endpointService.getAll();
  return sendSuccess(res, { data: endpoints });
});

export const getEndpointById = asyncHandler(async (req, res) => {
  const endpoint = await endpointService.getById(req.params.id);
  return sendSuccess(res, { data: endpoint });
});

export const createEndpoint = asyncHandler(async (req, res) => {
  const endpoint = await endpointService.create(req.body);
  return sendSuccess(res, {
    statusCode: 201,
    message: 'Endpoint created successfully',
    data: endpoint,
  });
});

export const updateEndpoint = asyncHandler(async (req, res) => {
  const endpoint = await endpointService.update(req.params.id, req.body);
  return sendSuccess(res, { message: 'Endpoint updated successfully', data: endpoint });
});

export const deleteEndpoint = asyncHandler(async (req, res) => {
  await endpointService.delete(req.params.id);
  return sendSuccess(res, { message: 'Endpoint deleted successfully' });
});
