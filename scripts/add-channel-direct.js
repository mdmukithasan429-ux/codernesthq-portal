// Direct MongoDB script to add WhatsApp/SMS channels
// Run this in MongoDB shell (mongosh) or MongoDB Compass

const channels = [
  {
    platform: "WHATSAPP",
    identifier: "+8801302522870",
    label: "Admin WhatsApp (Personal)",
    order: 0,
    isActive: true,
    isVerified: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    platform: "SMS",
    identifier: "+8801302522870",
    label: "Admin SMS (Personal)",
    order: 0,
    isActive: true,
    isVerified: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  }
];

// For MongoDB shell:
// db.AlertChannel.insertMany(channels);

// For Prisma (run with npx tsx):
/*
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function add() {
  for (const ch of channels) {
    await prisma.alertChannel.upsert({
      where: {
        platform_identifier: { platform: ch.platform, identifier: ch.identifier }
      },
      update: { ...ch, otpHash: null, otpExpiresAt: null },
      create: { ...ch, otpHash: null, otpExpiresAt: null }
    });
    console.log(`Added ${ch.platform}: ${ch.identifier}`);
  }
}
add().finally(() => prisma.$disconnect());
*/

printjson(channels);