import { PrismaClient } from '@prisma/client';
import { hash } from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...\n');

  // Create or find default tenant
  console.log('📦 Creating default tenant...');
  const tenant = await prisma.tenant.upsert({
    where: { subdomain: 'default' },
    update: {},
    create: {
      id: 'default-tenant-001',
      subdomain: 'default',
      name: 'Default Organization',
      companyName: 'SLICT ERP',
      status: 'ACTIVE',
      plan: 'professional',
      settings: {
        registrationNumber: 'REG-001',
        industry: 'Technology',
        country: 'US',
      },
    },
  });
  console.log(`✅ Tenant created: ${tenant.id} (${tenant.name})\n`);

  // Create admin user
  console.log('👤 Creating admin user...');
  const hashedPassword = await hash('admin123', 10);

  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@slicterp.com' },
    update: {},
    create: {
      email: 'admin@slicterp.com',
      name: 'System Administrator',
      password: hashedPassword,
      isSuperAdmin: true,
      isActive: true,
      tenantId: tenant.id,
    },
  });
  console.log(`✅ Admin user created: ${adminUser.email}\n`);

  // Create test users
  console.log('👥 Creating test users...');
  const testUsers = [
    {
      email: 'manager@slicterp.com',
      name: 'Test Manager',
      password: 'manager123',
      isSuperAdmin: false,
    },
    {
      email: 'user@slicterp.com',
      name: 'Test User',
      password: 'user123',
      isSuperAdmin: false,
    },
  ];

  for (const userData of testUsers) {
    const hashedPwd = await hash(userData.password, 10);
    await prisma.user.upsert({
      where: { email: userData.email },
      update: {},
      create: {
        email: userData.email,
        name: userData.name,
        password: hashedPwd,
        isSuperAdmin: userData.isSuperAdmin,
        isActive: true,
        tenantId: tenant.id,
      },
    });
    console.log(`  ✅ ${userData.email}`);
  }
  console.log('');

  console.log('═══════════════════════════════════════════');
  console.log('🎉 Seeding completed successfully!');
  console.log('═══════════════════════════════════════════');
  console.log('\n📝 Login Credentials:');
  console.log('  Admin:   admin@slicterp.com / admin123');
  console.log('  Manager: manager@slicterp.com / manager123');
  console.log('  User:    user@slicterp.com / user123');
  console.log('═══════════════════════════════════════════\n');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

