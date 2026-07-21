import crmTypeService from '../services/crmTypeService.js';
import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';

export const getAllCrmTypes = asyncHandler(async (req, res) => {
  const crmTypes = await crmTypeService.getAll();
  return sendSuccess(res, { data: crmTypes });
});

export const getCrmTypeById = asyncHandler(async (req, res) => {
  const crmType = await crmTypeService.getById(req.params.id);
  return sendSuccess(res, { data: crmType });
});

export const createCrmType = asyncHandler(async (req, res) => {
  const crmType = await crmTypeService.create(req.body);
  return sendSuccess(res, {
    statusCode: 201,
    message: 'CRM type created successfully',
    data: crmType,
  });
});

export const updateCrmType = asyncHandler(async (req, res) => {
  const crmType = await crmTypeService.update(req.params.id, req.body);
  return sendSuccess(res, { message: 'CRM type updated successfully', data: crmType });
});

export const deleteCrmType = asyncHandler(async (req, res) => {
  await crmTypeService.delete(req.params.id);
  return sendSuccess(res, { message: 'CRM type deleted successfully' });
});
