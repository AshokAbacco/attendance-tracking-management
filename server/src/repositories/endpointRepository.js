import prisma from '../config/db.js';

class EndpointRepository {
  async findById(id) {
    return prisma.crmEndpoint.findUnique({
      where: { id },
      include: { crmType: true },
    });
  }

  async findAll() {
    return prisma.crmEndpoint.findMany({
      include: { crmType: true, devices: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(data) {
    return prisma.crmEndpoint.create({ data });
  }

  async update(id, data) {
    return prisma.crmEndpoint.update({ where: { id }, data });
  }

  async delete(id) {
    return prisma.crmEndpoint.delete({ where: { id } });
  }
}

export default new EndpointRepository();
