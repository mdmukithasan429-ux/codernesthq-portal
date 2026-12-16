#!/usr/bin/env npx tsx
/**
 * Add WhatsApp and/or SMS Alert Channel directly to database
 * Usage: npx tsx scripts/add-whatsapp-channel.ts [whatsapp|sms|both]
 * Default: both
 */

import { PrismaClient } from '@prisma/client';
import crypto from 'crypto';

const prisma = new PrismaClient();

function normalizePhoneNumber(phone: string): string {
  let cleaned = phone.replace(/[^0-9+]/g, '').trim();

  // Bangladesh local 11-digit format: 013..., 017..., 018..., 019...
  if (cleaned.startsWith('01') && cleaned.length === 11) {
    return `+88${cleaned}`;
  }

  // BD format with 88 without plus: 8801XXXXXXXXX
  if (cleaned.startsWith('8801') && cleaned.length === 13) {
    return `+${cleaned}`;
  }

  if (!cleaned.startsWith('+')) {
    cleaned = `+${cleaned}`;
  }
  return cleaned;
}

function hashOtp(otp: string): string {
  return crypto.createHash('sha256').update(otp).digest('hex');
}

interface ChannelConfig {
  platform: 'WHATSAPP' | 'SMS';
  identifier: string;
  label: string;
}

async function addChannel(config: ChannelConfig) {
  const cleanIdentifier = normalizePhoneNumber(config.identifier);

  console.log(`\n📱 Adding ${config.platform} channel for: ${cleanIdentifier}`);

  try {
    const existing = await prisma.alertChannel.findUnique({
      where: {
        platform_identifier: {
          platform: config.platform,
          identifier: cleanIdentifier,
        },
      },
    });

    if (existing) {
      console.log(`⚠️ ${config.platform} Channel already exists. Updating to verified & active...`);

      const updated = await prisma.alertChannel.update({
        where: { id: existing.id },
        data: {
          label: config.label,
          isVerified: true,
          isActive: true,
          otpHash: null,
          otpExpiresAt: null,
        },
      });

      console.log(`✅ ${config.platform} Channel updated successfully!`);
      console.log(`   ID: ${updated.id}`);
      console.log(`   Platform: ${updated.platform}`);
      console.log(`   Identifier: ${updated.identifier}`);
      console.log(`   Label: ${updated.label}`);
      console.log(`   Verified: ${updated.isVerified}`);
      console.log(`   Active: ${updated.isActive}`);
      return;
    }

    const channel = await prisma.alertChannel.create({
      data: {
        platform: config.platform,
        identifier: cleanIdentifier,
        label: config.label,
        isVerified: true,
        isActive: true,
        otpHash: null,
        otpExpiresAt: null,
      },
    });

    console.log(`✅ ${config.platform} Channel added successfully!`);
    console.log('─────────────────────────────────────');
    console.log(`   ID: ${channel.id}`);
    console.log(`   Platform: ${channel.platform}`);
    console.log(`   Identifier: ${channel.identifier}`);
    console.log(`   Label: ${channel.label}`);
    console.log(`   Verified: ${channel.isVerified}`);
    console.log(`   Active: ${channel.isActive}`);
    console.log(`   Created: ${channel.createdAt.toISOString()}`);
    console.log('─────────────────────────────────────');

  } catch (error) {
    console.error(`❌ ${config.platform} Error:`, error);
    throw error;
  }
}

async function main() {
  // Get mode from command line: whatsapp, sms, or both (default)
  const mode = (process.argv[2] || 'both').toLowerCase();

  const phoneNumber = '+8801302522870';

  console.log('🚀 Adding Alert Channel(s) for +8801302522870');
  console.log('=============================================');
  console.log(`Mode: ${mode.toUpperCase()}`);

  const channelsToAdd: ChannelConfig[] = [];

  if (mode === 'whatsapp' || mode === 'both') {
    channelsToAdd.push({
      platform: 'WHATSAPP',
      identifier: phoneNumber,
      label: 'Admin WhatsApp (Personal)',
    });
  }

  if (mode === 'sms' || mode === 'both') {
    channelsToAdd.push({
      platform: 'SMS',
      identifier: phoneNumber,
      label: 'Admin SMS (Personal)',
    });
  }

  if (channelsToAdd.length === 0) {
    console.log('❌ Invalid mode. Use: whatsapp, sms, or both');
    process.exit(1);
  }

  for (const config of channelsToAdd) {
    await addChannel(config);
  }

  console.log('\n🎉 Done! Check /admin/settings/alerts');
  console.log('\n📋 Important Notes:');
  console.log('─'.repeat(50));
  console.log('📱 WHATSAPP channel → Uses Meta Graph API (WhatsApp Business)');
  console.log('   Requires: WHATSAPP_ACCESS_TOKEN + WHATSAPP_PHONE_NUMBER_ID');
  console.log('   Set in: Gateway Settings Modal → WhatsApp section');
  console.log('');
  console.log('📨 SMS channel → Uses Twilio or Generic SMS Gateway');
  console.log('   Requires: TWILIO_ACCOUNT_SID + TWILIO_AUTH_TOKEN + TWILIO_PHONE_NUMBER');
  console.log('   Set in: Gateway Settings Modal → Twilio SMS section');
  console.log('');
  console.log('💡 If you only want WhatsApp alerts, run:');
  console.log('   npx tsx scripts/add-whatsapp-channel.ts whatsapp');
  console.log('─'.repeat(50));

  await prisma.$disconnect();
}

main();