/**
 * Script to sync module permissions for all existing users
 * Run this script whenever new modules are added to the system
 *
 * Usage:
 *   npx ts-node scripts/sync-module-permissions.ts
 *   or
 *   npm run sync-modules
 */

import { PrismaClient } from '@prisma/client';
import { syncModulePermissions } from '../src/lib/modules';

const prisma = new PrismaClient();

async function syncAllUsers() {
  console.log('🔄 Starting module permissions sync for all users...\n');

  try {
    // Get all users
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        password: true,
        avatar: true,
        isActive: true,
        isSuperAdmin: true,
        tenantId: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    console.log(`📊 Found ${users.length} users to sync\n`);

    let successCount = 0;
    let errorCount = 0;
    let updatedCount = 0;

    for (const user of users) {
      try {
        // Type assertion until Prisma client is regenerated
        const userWithPermissions = user as typeof user & {
          modulePermissions?: Record<string, unknown>;
          role?: string;
        };

        const userRole = (userWithPermissions.role as 'ADMIN' | 'MANAGER' | 'USER' | 'VIEWER') || 'USER';
        const existingPermissions = (userWithPermissions.modulePermissions as Record<string, unknown>) || {};

        // Calculate how many modules existed before
        const modulesBefore = Object.keys(existingPermissions).length;

        // Sync permissions
        const syncedPermissions = syncModulePermissions(existingPermissions, userRole);

        // Calculate how many modules exist after
        const modulesAfter = Object.keys(syncedPermissions).length;
        const modulesAdded = modulesAfter - modulesBefore;

        // Update user
        await prisma.user.update({
          where: { id: user.id },
          data: {
            ...userWithPermissions,
            modulePermissions: syncedPermissions as never
          } as never,
        });

        if (modulesAdded > 0) {
          console.log(`✅ ${user.email} (${userRole}): Added ${modulesAdded} new module(s)`);
          updatedCount++;
        } else {
          console.log(`✓  ${user.email} (${userRole}): Already up to date`);
        }

        successCount++;
      } catch (error) {
        console.error(`❌ Error syncing ${user.email}:`, error);
        errorCount++;
      }
    }

    console.log('\n' + '='.repeat(60));
    console.log('📋 Sync Summary:');
    console.log('='.repeat(60));
    console.log(`Total Users:     ${users.length}`);
    console.log(`✅ Success:       ${successCount}`);
    console.log(`📝 Updated:       ${updatedCount}`);
    console.log(`❌ Errors:        ${errorCount}`);
    console.log('='.repeat(60));

    if (errorCount === 0) {
      console.log('\n🎉 All users synced successfully!');
    } else {
      console.log('\n⚠️  Some users failed to sync. Please check the errors above.');
    }

  } catch (error) {
    console.error('❌ Fatal error during sync:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

// Run the sync
syncAllUsers()
  .then(() => {
    console.log('\n✅ Sync completed');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Sync failed:', error);
    process.exit(1);
  });

