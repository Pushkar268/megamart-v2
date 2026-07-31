import * as bcrypt from 'bcrypt';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const email = process.env.ADMIN_EMAIL || 'admin@megamart.com';
  const password = process.env.ADMIN_PASSWORD || 'Admin@123';

  const existingRole = await prisma.role.findUnique({ where: { name: 'ADMIN' } });
  const role = existingRole ?? (await prisma.role.create({ data: { name: 'ADMIN' } }));

  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) {
    console.log('Admin already exists:', email);
    return;
  }

  const hash = await bcrypt.hash(password, 10);

  await prisma.user.create({
    data: {
      roleId: role.id,
      fullName: 'Admin',
      email,
      passwordHash: hash,
      status: 'ACTIVE',
    },
  });

  console.log('Admin created:', email);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
