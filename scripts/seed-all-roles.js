
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const prisma = new PrismaClient();

async function main() {
  const password = 'password123';
  const hashedPassword = await bcrypt.hash(password, 10);

  const users = [
    {
      name: 'Admin User',
      email: 'admin@example.com',
      password: hashedPassword,
      role: 'admin',
    },
    {
      name: 'Manager User',
      email: 'manager@example.com',
      password: hashedPassword,
      role: 'manager',
    },
    {
      name: 'Operator User',
      email: 'operator@example.com',
      password: hashedPassword,
      role: 'operator',
    },
  ];

  console.log('Seeding users...');

  for (const user of users) {
    const upsertedUser = await prisma.user.upsert({
      where: { email: user.email },
      update: {
        role: user.role,
        name: user.name,
      },
      create: user,
    });
    console.log(`Created/Updated user: ${upsertedUser.email} with role: ${upsertedUser.role}`);
  }

  console.log('Seeding completed.');
  console.log('Logins:');
  console.log('Admin: admin@example.com / password123');
  console.log('Manager: manager@example.com / password123');
  console.log('Operator: operator@example.com / password123');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
