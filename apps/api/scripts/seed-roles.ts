import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const roles = ['ADMIN', 'MANAGER', 'STAFF'];
  for (const name of roles) {
    const exists = await prisma.role.findUnique({ where: { name } });
    if (!exists) await prisma.role.create({ data: { name } });
  }
  console.log('Roles ensured');
}

main().finally(async () => prisma.$disconnect());
