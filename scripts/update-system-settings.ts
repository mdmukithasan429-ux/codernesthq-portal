#!/usr/bin/env npx tsx
/**
 * Update SystemSettings in MongoDB
 * Replace ClippingBD with CoderNestHQ everywhere
 */

import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('🔄 Updating SystemSettings...')

  // Check current settings
  const current = await prisma.systemSettings.findUnique({
    where: { id: 'global_settings' },
  })

  console.log('Current settings:', JSON.stringify(current, null, 2))

  // Update settings - remove ClippingBD references
  const updated = await prisma.systemSettings.update({
    where: { id: 'global_settings' },
    data: {
      siteName: 'CoderNestHQ',
      siteTitle: 'Elite B2B Software Agency',
      primaryEmail: 'contact@codernesthq.online',
      supportEmail: 'support@codernesthq.online',
      address: 'Bangladesh\nServing US & EU Global Markets',
      phone: '+8801302522870',
    },
  })

  console.log('✅ Settings updated successfully:')
  console.log('   siteName:', updated.siteName)
  console.log('   siteTitle:', updated.siteTitle)
  console.log('   primaryEmail:', updated.primaryEmail)
  console.log('   supportEmail:', updated.supportEmail)
  console.log('   address:', updated.address)
  console.log('   phone:', updated.phone)

  await prisma.$disconnect()
}

main()
  .catch((e) => {
    console.error('❌ Error:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })