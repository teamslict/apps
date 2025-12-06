
import { PrismaClient } from '@prisma/client';
import { hash } from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
    console.log('🌱 Starting demo data seeding...');

    // 1. Find or Create Demo Tenant
    let tenant = await prisma.tenant.findUnique({
        where: { subdomain: 'demo' },
    });

    if (!tenant) {
        console.log('Creating demo tenant...');
        tenant = await prisma.tenant.create({
            data: {
                name: 'Demo Company',
                subdomain: 'demo',
                companyName: 'Demo Company Ltd.',
                plan: 'ENTERPRISE',
                status: 'ACTIVE',
            },
        });
    } else {
        console.log('Demo tenant found.');
    }

    const tenantId = tenant.id;

    // 2. Ensure Demo User Exists
    const demoEmail = 'demo@slict.lk';
    let user = await prisma.user.findUnique({
        where: { email: demoEmail },
    });

    if (!user) {
        console.log('Creating demo user...');
        const hashedPassword = await hash('demo@slict', 12);
        user = await prisma.user.create({
            data: {
                name: 'Demo User',
                email: demoEmail,
                password: hashedPassword,
                role: 'ADMIN',
                isSuperAdmin: false,
                tenantId: tenantId,
                isActive: true,
                modulePermissions: {
                    dashboard: { enabled: true, view: true, edit: true },
                    sales: { enabled: true, view: true, edit: true },
                    accounting: { enabled: true, view: true, edit: true },
                    inventory: { enabled: true, view: true, edit: true },
                    manufacturing: { enabled: true, view: true, edit: true },
                    hr: { enabled: true, view: true, edit: true },
                    projects: { enabled: true, view: true, edit: true },
                    crm: { enabled: true, view: true, edit: true },
                    website: { enabled: true, view: true, edit: true },
                    pos: { enabled: true, view: true, edit: true },
                    marketing: { enabled: true, view: true, edit: true },
                },
            },
        });
    } else {
        // Ensure user is linked to demo tenant
        if (user.tenantId !== tenantId) {
            await prisma.user.update({
                where: { id: user.id },
                data: { tenantId: tenantId }
            });
        }
    }

    // Helper to create if not exists
    const createIfNotExists = async (model: any, where: any, data: any) => {
        const exists = await model.findFirst({ where });
        if (!exists) {
            return await model.create({ data });
        }
        return exists;
    };

    // ============================================================================
    // SALES & CRM
    // ============================================================================
    console.log('Seeding Sales & CRM...');

    // Customers
    const customer1 = await createIfNotExists(prisma.customer, { email: 'john@example.com', tenantId }, {
        name: 'John Doe',
        email: 'john@example.com',
        phone: '+1234567890',
        company: 'Acme Corp',
        type: 'COMPANY',
        status: 'ACTIVE',
        tenantId,
    });

    const customer2 = await createIfNotExists(prisma.customer, { email: 'jane@example.com', tenantId }, {
        name: 'Jane Smith',
        email: 'jane@example.com',
        phone: '+0987654321',
        company: 'Global Tech',
        type: 'INDIVIDUAL',
        status: 'ACTIVE',
        tenantId,
    });

    // Leads
    await createIfNotExists(prisma.lead, { email: 'lead@example.com', tenantId }, {
        name: 'Interested Lead',
        email: 'lead@example.com',
        status: 'NEW',
        source: 'WEBSITE',
        tenantId,
    });

    // Opportunities
    await createIfNotExists(prisma.opportunity, { name: 'Big Deal', tenantId }, {
        name: 'Big Deal',
        amount: 50000,
        stage: 'PROPOSAL',
        probability: 60,
        customerId: customer1.id,
        tenantId,
    });

    // Sales Orders
    await createIfNotExists(prisma.salesOrder, { number: 'SO-001', tenantId }, {
        number: 'SO-001',
        customerId: customer1.id,
        total: 1000,
        grandTotal: 1000,
        status: 'CONFIRMED',
        tenantId,
    });

    // ============================================================================
    // INVENTORY
    // ============================================================================
    console.log('Seeding Inventory...');

    // Products
    const product1 = await createIfNotExists(prisma.product, { sku: 'PROD-001', tenantId }, {
        name: 'Laptop Pro',
        sku: 'PROD-001',
        description: 'High performance laptop',
        type: 'STORABLE',
        salePrice: 1200,
        costPrice: 800,
        stockQty: 50,
        isActive: true,
        tenantId,
    });

    const product2 = await createIfNotExists(prisma.product, { sku: 'SERV-001', tenantId }, {
        name: 'Consulting Service',
        sku: 'SERV-001',
        description: 'Expert consulting',
        type: 'SERVICE',
        salePrice: 150,
        costPrice: 0,
        isActive: true,
        tenantId,
    });

    // Warehouses
    const warehouse = await createIfNotExists(prisma.warehouse, { code: 'WH-MAIN', tenantId }, {
        name: 'Main Warehouse',
        code: 'WH-MAIN',
        address: '123 Warehouse St',
        isActive: true,
        tenantId,
    });

    // Stock Movements
    await createIfNotExists(prisma.stockMovement, { reference: 'INIT-STOCK', tenantId }, {
        productId: product1.id,
        warehouseId: warehouse.id,
        type: 'IN',
        quantity: 50,
        reference: 'INIT-STOCK',
        tenantId,
    });

    // ============================================================================
    // ACCOUNTING
    // ============================================================================
    console.log('Seeding Accounting...');

    // Invoices
    await createIfNotExists(prisma.invoice, { number: 'INV-001', tenantId }, {
        number: 'INV-001',
        customerId: customer1.id,
        status: 'PAID',
        issueDate: new Date(),
        dueDate: new Date(new Date().setDate(new Date().getDate() + 30)),
        subtotal: 1200,
        total: 1200,
        amountDue: 0,
        amountPaid: 1200,
        tenantId,
    });

    // Accounts
    await createIfNotExists(prisma.account, { code: '1000', tenantId }, {
        code: '1000',
        name: 'Cash',
        type: 'ASSET',
        tenantId,
    });

    // ============================================================================
    // HR
    // ============================================================================
    console.log('Seeding HR...');

    // Departments
    const dept = await createIfNotExists(prisma.department, { code: 'IT', tenantId }, {
        name: 'IT Department',
        code: 'IT',
        tenantId,
    });

    // Employees
    const employee = await createIfNotExists(prisma.employee, { employeeId: 'EMP-001', tenantId }, {
        firstName: 'Alice',
        lastName: 'Wonderland',
        email: 'alice@example.com',
        employeeId: 'EMP-001',
        position: 'Developer',
        departmentId: dept.id,
        hireDate: new Date(),
        tenantId,
    });

    // ============================================================================
    // PROJECTS
    // ============================================================================
    console.log('Seeding Projects...');

    const project = await createIfNotExists(prisma.project, { code: 'PRJ-001', tenantId }, {
        name: 'Website Redesign',
        code: 'PRJ-001',
        status: 'IN_PROGRESS',
        startDate: new Date(),
        tenantId,
    });

    await createIfNotExists(prisma.task, { title: 'Design Mockups', projectId: project.id, tenantId }, {
        title: 'Design Mockups',
        status: 'DONE',
        projectId: project.id,
        tenantId,
    });

    // ============================================================================
    // MANUFACTURING
    // ============================================================================
    console.log('Seeding Manufacturing...');

    await createIfNotExists(prisma.manufacturingOrder, { orderNumber: 'MO-001', tenantId }, {
        orderNumber: 'MO-001',
        productName: 'Custom Laptop',
        quantityToProduce: 10,
        status: 'IN_PROGRESS',
        tenantId,
    });

    // ============================================================================
    // REAL ESTATE
    // ============================================================================
    console.log('Seeding Real Estate...');

    await createIfNotExists(prisma.property, { title: 'Luxury Villa', tenantId }, {
        title: 'Luxury Villa',
        propertyType: 'HOUSE',
        listingType: 'SALE',
        address: '123 Ocean View',
        city: 'Miami',
        state: 'FL',
        zipCode: '33101',
        country: 'USA',
        price: 1500000,
        bedrooms: 5,
        bathrooms: 4,
        area: 4500,
        status: 'AVAILABLE',
        tenantId,
    });

    // ============================================================================
    // HOTEL
    // ============================================================================
    console.log('Seeding Hotel...');

    await createIfNotExists(prisma.hotelRoom, { roomNumber: '101', tenantId }, {
        roomNumber: '101',
        roomType: 'DELUXE',
        basePrice: 200,
        status: 'AVAILABLE',
        tenantId,
    });

    // ============================================================================
    // RESTAURANT
    // ============================================================================
    console.log('Seeding Restaurant...');

    await createIfNotExists(prisma.restaurantTable, { number: 'T1', tenantId }, {
        number: 'T1',
        capacity: 4,
        status: 'AVAILABLE',
        tenantId,
    });

    // ============================================================================
    // EVENTS
    // ============================================================================
    console.log('Seeding Events...');

    await createIfNotExists(prisma.marketingEvent, { title: 'Tech Conference 2025', tenantId }, {
        title: 'Tech Conference 2025',
        eventType: 'CONFERENCE',
        startDate: new Date(new Date().setDate(new Date().getDate() + 60)),
        status: 'PUBLISHED',
        tenantId,
    });

    // ============================================================================
    // KNOWLEDGE BASE
    // ============================================================================
    console.log('Seeding Knowledge Base...');

    await createIfNotExists(prisma.knowledgeArticle, { slug: 'getting-started', tenantId }, {
        title: 'Getting Started Guide',
        slug: 'getting-started',
        content: 'Welcome to the platform. Here is how to get started...',
        isPublished: true,
        category: 'General',
        tenantId,
    });

    // ============================================================================
    // FORUM
    // ============================================================================
    console.log('Seeding Forum...');

    await createIfNotExists(prisma.forumTopic, { slug: 'welcome-topic', tenantId }, {
        title: 'Welcome to the Community',
        slug: 'welcome-topic',
        authorName: 'Admin',
        status: 'OPEN',
        tenantId,
    });

    // ============================================================================
    // COURSES
    // ============================================================================
    console.log('Seeding Courses...');

    await createIfNotExists(prisma.course, { slug: 'erp-basics', tenantId }, {
        title: 'ERP Basics',
        slug: 'erp-basics',
        description: 'Learn the fundamentals of ERP systems.',
        isPublished: true,
        level: 'BEGINNER',
        tenantId,
    });

    console.log('✅ Demo data seeding completed!');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
