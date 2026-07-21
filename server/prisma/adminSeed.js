// Seeds (or resets) the single admin login used by the admin panel.
//   Username: admin@gmail.com
//   Password: 123456
//
// Uses upsert, so it's safe to run multiple times without creating
// duplicates — running it again will reset the password back to 123456
// if it was ever changed.
//
// Run with: node adminSeed.js

import pkg from '@prisma/client';
import bcrypt from 'bcryptjs';

const { PrismaClient } = pkg;
const prisma = new PrismaClient();

const ADMIN_USERNAME = 'admin@gmail.com';
const ADMIN_PASSWORD = '123456';

async function main() {
  console.log('Admin seeding started...');

  const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 10);

  const admin = await prisma.admin.upsert({
    where: { username: ADMIN_USERNAME },
    update: {
      passwordHash,
      isActive: true,
    },
    create: {
      username: ADMIN_USERNAME,
      passwordHash,
      isActive: true,
    },
  });

  console.log('Admin ready:', admin.username, admin.id);
  console.log('Seeding completed successfully.');
}

main()
  .catch((err) => {
    console.error('Admin seeding failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });