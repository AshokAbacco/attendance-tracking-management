import prisma from '../config/db.js';

class CrmTypeRepository {
  async findById(id) {
    return prisma.crmType.findUnique({ where: { id } });
  }

  async findByName(name) {
    return prisma.crmType.findUnique({ where: { name } });
  }

  async findAll() {
    return prisma.crmType.findMany({
      include: { endpoints: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(data) {
    return prisma.crmType.create({ data });
  }

  async update(id, data) {
    return prisma.crmType.update({ where: { id }, data });
  }

  async delete(id) {
    return prisma.crmType.delete({ where: { id } });
  }
}

export default new CrmTypeRepository();
