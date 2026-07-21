// Single shared Prisma Client instance for the whole app.
// Prevents exhausting DB connections by creating a new client per request.
import pkg from '@prisma/client';
const { PrismaClient } = pkg;


const prisma = new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
});

export default prisma;
