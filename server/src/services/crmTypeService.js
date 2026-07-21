import crmTypeRepository from '../repositories/crmTypeRepository.js';
import AppError from '../utils/AppError.js';

class CrmTypeService {
  async getAll() {
    return crmTypeRepository.findAll();
  }

  async getById(id) {
    const crmType = await crmTypeRepository.findById(id);
    if (!crmType) {
      throw new AppError(`CRM type with id "${id}" not found`, 404, 'CRM_TYPE_NOT_FOUND');
    }
    return crmType;
  }

  async create({ name, description }) {
    if (!name) {
      throw new AppError('name is required', 400, 'VALIDATION_ERROR');
    }

    const existing = await crmTypeRepository.findByName(name);
    if (existing) {
      throw new AppError(`CRM type "${name}" already exists`, 409, 'DUPLICATE_CRM_TYPE');
    }

    return crmTypeRepository.create({ name, description });
  }

  async update(id, data) {
    await this.getById(id);
    return crmTypeRepository.update(id, data);
  }

  async delete(id) {
    await this.getById(id);
    return crmTypeRepository.delete(id);
  }
}

export default new CrmTypeService();
