import deviceRepository from '../repositories/deviceRepository.js';
import endpointRepository from '../repositories/endpointRepository.js';
import AppError from '../utils/AppError.js';

class DeviceService {
  async getAll() {
    return deviceRepository.findAll();
  }

  async getById(id) {
    const device = await deviceRepository.findById(id);
    if (!device) {
      throw new AppError(`Device with id "${id}" not found`, 404, 'DEVICE_NOT_FOUND');
    }
    return device;
  }

  async create({ crmEndpointId, serialNo, deviceId, deviceName, location }) {
    if (!crmEndpointId || !serialNo) {
      throw new AppError('crmEndpointId and serialNo are required', 400, 'VALIDATION_ERROR');
    }

    const endpoint = await endpointRepository.findById(crmEndpointId);
    if (!endpoint) {
      throw new AppError(
        `crmEndpointId "${crmEndpointId}" does not exist`,
        404,
        'ENDPOINT_NOT_FOUND'
      );
    }

    const existing = await deviceRepository.findBySerialNo(serialNo);
    if (existing) {
      throw new AppError(
        `A device with SerialNo "${serialNo}" already exists`,
        409,
        'DUPLICATE_SERIAL_NO'
      );
    }

    return deviceRepository.create({
      crmEndpointId,
      serialNo,
      deviceId,
      deviceName,
      location,
    });
  }

  async update(id, data) {
    await this.getById(id); // throws 404 if not found
    return deviceRepository.update(id, data);
  }

  async delete(id) {
    await this.getById(id);
    return deviceRepository.delete(id);
  }
}

export default new DeviceService();
