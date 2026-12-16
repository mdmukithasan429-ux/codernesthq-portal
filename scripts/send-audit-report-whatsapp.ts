#!/usr/bin/env npx tsx
/**
 * Send Audit Report via WhatsApp
 *
 * Usage: npx tsx scripts/send-audit-report-whatsapp.ts <phone_number> [access_token] [phone_number_id]
 * Example: npx tsx scripts/send-audit-report-whatsapp.ts "+1234567890" "your_token" "123456789"
 */

import * as fs from 'fs';
import * as path from 'path';

async function sendWhatsAppTextMessage(
  to: string,
  text: string,
  accessToken: string,
  phoneNumberId: string
): Promise<{ success: boolean; data?: any; error?: string }> {
  const url = `https://graph.facebook.com/v20.0/${phoneNumberId}/messages`;

  const payload = {
    messaging_product: 'whatsapp',
    recipient_type: 'individual',
    to: to.replace(/\D/g, ''),
    type: 'text',
    text: { body: text },
  };

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('WhatsApp API Error:', data);
      return { success: false, error: data.error?.message || 'Failed to send WhatsApp message' };
    }

    return { success: true, data };
  } catch (error: unknown) {
    console.error('Error in sendWhatsAppTextMessage:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown WhatsApp network error',
    };
  }
}

async function sendAuditReport(phoneNumber: string, accessToken: string, phoneNumberId: string) {
  // Read the audit report
  const reportPath = path.join(process.cwd(), 'AUDIT_REPORT.md');
  const reportContent = fs.readFileSync(reportPath, 'utf-8');

  // Create a concise message for WhatsApp
  const message = `📋 *CoderNestHQ TypeScript Audit Report*

✅ *Status:* COMPLETED
📅 *Date:* ${new Date().toLocaleDateString()}

*Issues Fixed:*
1. Fixed \`createdAt\`/\`updatedAt\` type mismatch (Date vs String)
2. Fixed \`platform\` type mismatch (string vs PlatformType enum)

*File Modified:*
• \`src/components/layout/Footer.tsx\`

*Verification:* \`npx tsc --noEmit\` → No errors in Footer.tsx

Full report available in repository.`;

  console.log(`Sending audit report to ${phoneNumber}...`);

  const result = await sendWhatsAppTextMessage(phoneNumber, message, accessToken, phoneNumberId);

  if (result.success) {
    console.log('✅ Audit report sent successfully via WhatsApp!');
    console.log('Message ID:', result.data?.messages?.[0]?.id);
  } else {
    console.error('❌ Failed to send WhatsApp message:', result.error);
    process.exit(1);
  }
}

// Get arguments from command line
const phoneNumber = process.argv[2];
const accessToken = process.argv[3] || process.env.WHATSAPP_ACCESS_TOKEN;
const phoneNumberId = process.argv[4] || process.env.WHATSAPP_PHONE_NUMBER_ID;

if (!phoneNumber) {
  console.error('Usage: npx tsx scripts/send-audit-report-whatsapp.ts <phone_number> [access_token] [phone_number_id]');
  console.error('Example: npx tsx scripts/send-audit-report-whatsapp.ts "+1234567890" "your_token" "123456789"');
  process.exit(1);
}

if (!accessToken || !phoneNumberId) {
  console.error('❌ WhatsApp credentials not configured.');
  console.error('   Provide as arguments or set WHATSAPP_ACCESS_TOKEN and WHATSAPP_PHONE_NUMBER_ID env vars');
  process.exit(1);
}

sendAuditReport(phoneNumber, accessToken, phoneNumberId).catch(console.error);