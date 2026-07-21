import prisma from '../config/db.js';

class DeviceRepository {
  /**
   * Find a device by its unique SerialNo, including its CRM endpoint
   * and that endpoint's CRM type in a single query.
   */
  async findBySerialNo(serialNo) {
    return prisma.biometricDevice.findUnique({
      where: { serialNo },
      include: {
        crmEndpoint: {
          include: {
            crmType: true,
          },
        },
      },
    });
  }

  async findById(id) {
    return prisma.biometricDevice.findUnique({
      where: { id },
      include: { crmEndpoint: true },
    });
  }

  async findAll() {
    return prisma.biometricDevice.findMany({
      include: { crmEndpoint: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(data) {
    return prisma.biometricDevice.create({ data });
  }

  async update(id, data) {
    return prisma.biometricDevice.update({ where: { id }, data });
  }

  async delete(id) {
    return prisma.biometricDevice.delete({ where: { id } });
  }
}

export default new DeviceRepository();
