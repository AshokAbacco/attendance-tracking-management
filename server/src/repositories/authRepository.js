import prisma from '../config/db.js';

class AuthRepository {
  async findByUsername(username) {
    return prisma.admin.findUnique({ where: { username } });
  }

  async create(data) {
    return prisma.admin.create({ data });
  }
}

export default new AuthRepository();