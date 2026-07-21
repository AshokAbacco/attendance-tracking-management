import endpointRepository from '../repositories/endpointRepository.js';
import crmTypeRepository from '../repositories/crmTypeRepository.js';
import AppError from '../utils/AppError.js';

class EndpointService {
  async getAll() {
    return endpointRepository.findAll();
  }

  async getById(id) {
    const endpoint = await endpointRepository.findById(id);
    if (!endpoint) {
      throw new AppError(`Endpoint with id "${id}" not found`, 404, 'ENDPOINT_NOT_FOUND');
    }
    return endpoint;
  }

  async create({ crmTypeId, crmName, endpointUrl }) {
    if (!crmTypeId || !crmName || !endpointUrl) {
      throw new AppError(
        'crmTypeId, crmName and endpointUrl are required',
        400,
        'VALIDATION_ERROR'
      );
    }

    const crmType = await crmTypeRepository.findById(crmTypeId);
    if (!crmType) {
      throw new AppError(`crmTypeId "${crmTypeId}" does not exist`, 404, 'CRM_TYPE_NOT_FOUND');
    }

    return endpointRepository.create({ crmTypeId, crmName, endpointUrl });
  }

  async update(id, data) {
    await this.getById(id);
    return endpointRepository.update(id, data);
  }

  async delete(id) {
    await this.getById(id);
    return endpointRepository.delete(id);
  }
}

export default new EndpointService();
