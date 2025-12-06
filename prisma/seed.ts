import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting seed...');

  // Create Tenant
  const tenant = await prisma.tenant.upsert({
    where: { subdomain: 'demo' },
    update: {},
    create: {
      subdomain: 'demo',
      name: 'Demo Company',
      companyName: 'Demo Company Inc.',
      status: 'ACTIVE',
      plan: 'professional',
    },
  });
  console.log('✅ Created tenant:', tenant.name);

  // Generate password hash
  const passwordHash = await bcrypt.hash('demo123', 10);

  // Create User
  const user = await prisma.user.upsert({
    where: { email: 'demo@slicterp.com' },
    update: {},
    create: {
      email: 'demo@slicterp.com',
      password: passwordHash, // password: demo123
      name: 'Demo User',
      tenantId: tenant.id,
      isActive: true,
      isSuperAdmin: true,
      role: 'ADMIN',
    },
  });
  console.log('✅ Created user:', user.email);

  // Create Customers
  await prisma.customer.create({
    data: {
      name: 'Acme Corporation',
      email: 'contact@acme.com',
      phone: '+1-555-0100',
      type: 'COMPANY',
      tenantId: tenant.id,
    },
  });

  await prisma.customer.create({
    data: {
      name: 'TechStart Inc',
      email: 'info@techstart.com',
      phone: '+1-555-0200',
      type: 'COMPANY',
      tenantId: tenant.id,
    },
  });
  console.log('✅ Created 2 customers');

  // Create Products
  await prisma.product.create({
    data: {
      sku: 'PROD-001',
      name: 'Laptop Pro 15"',
      description: 'High-performance laptop',
      type: 'STORABLE',
      salePrice: 1299.99,
      costPrice: 899.99,
      stockQty: 50,
      tenantId: tenant.id,
    },
  });

  await prisma.product.create({
    data: {
      sku: 'PROD-002',
      name: 'Wireless Mouse',
      description: 'Ergonomic wireless mouse',
      type: 'STORABLE',
      salePrice: 29.99,
      costPrice: 15.00,
      stockQty: 200,
      tenantId: tenant.id,
    },
  });

  await prisma.product.create({
    data: {
      sku: 'PROD-003',
      name: 'USB-C Hub',
      description: '7-in-1 USB-C adapter',
      type: 'STORABLE',
      salePrice: 49.99,
      costPrice: 25.00,
      stockQty: 150,
      tenantId: tenant.id,
    },
  });
  console.log('✅ Created 3 products');

  // Create Warehouse
  await prisma.warehouse.create({
    data: {
      name: 'Main Warehouse',
      code: 'WH-001',
      address: '123 Industrial Rd',
      tenantId: tenant.id,
    },
  });
  console.log('✅ Created warehouse');

  console.log('\n🎉 Seed completed successfully!');
  console.log('\n📊 Summary:');
  console.log('- 1 Tenant (demo)');
  console.log('- 1 User (demo@slicterp.com / password: demo123)');
  console.log('- 2 Customers');
  console.log('- 3 Products');
  console.log('- 1 Warehouse');
  console.log('\n🔑 Login Credentials:');
  console.log('   Email: demo@slicterp.com');
  console.log('   Password: demo123');
  console.log('   Role: ADMIN');
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error('❌ Seed failed:', e);
    await prisma.$disconnect();
    process.exit(1);
  });
