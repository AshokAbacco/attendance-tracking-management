// Seeds the database with the CRM type / endpoint / device you gave:
//   CrmType   -> "Company" (Abacco HR CRM)
//   Endpoint  -> https://abacco-hr-crm.onrender.com/api/hr-biometric/punch
//   Device    -> Serial No RSS202510129588, Device No 2, Bengaluru
//
// Uses upsert everywhere, so it's safe to run multiple times without
// creating duplicates.

import pkg from '@prisma/client';
const { PrismaClient } = pkg;

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding started...');

  // 1. CRM Type
  const companyType = await prisma.crmType.upsert({
    where: { name: 'Company' },
    update: {},
    create: {
      name: 'Company',
      description: 'Company / HR CRM',
      isActive: true,
    },
  });
  console.log('CrmType ready:', companyType.name, companyType.id);

  // 2. CRM Endpoint
  // (crmName is not unique in the schema, so we look it up manually
  // to keep this script idempotent)
  let endpoint = await prisma.crmEndpoint.findFirst({
    where: { endpointUrl: 'https://abacco-hr-crm.onrender.com/api/hr-biometric/punch' },
  });

  if (!endpoint) {
    endpoint = await prisma.crmEndpoint.create({
      data: {
        crmTypeId: companyType.id,
        crmName: 'Abacco HR CRM',
        endpointUrl: 'https://abacco-hr-crm.onrender.com/api/hr-biometric/punch',
        isActive: true,
      },
    });
    console.log('CrmEndpoint created:', endpoint.crmName, endpoint.id);
  } else {
    console.log('CrmEndpoint already exists:', endpoint.crmName, endpoint.id);
  }

  // 3. Biometric Device
  const device = await prisma.biometricDevice.upsert({
    where: { serialNo: 'RSS202510129588' },
    update: {
      crmEndpointId: endpoint.id,
      deviceId: '2',
      deviceName: 'RS 9',
      location: 'Bengaluru',
    },
    create: {
      crmEndpointId: endpoint.id,
      serialNo: 'RSS202510129588',
      deviceId: '2',
      deviceName: 'RS 9',
      location: 'Bengaluru',
      isActive: true,
    },
  });
  console.log('BiometricDevice ready:', device.serialNo, device.id);

  console.log('Seeding completed successfully.');
}

main()
  .catch((err) => {
    console.error('Seeding failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });