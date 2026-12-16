#!/bin/bash
# Send Audit Report via WhatsApp
# Usage: ./scripts/send-audit-report-whatsapp.sh "<phone_number>" "<access_token>" "<phone_number_id>"
# Or: WHATSAPP_ACCESS_TOKEN=xxx WHATSAPP_PHONE_NUMBER_ID=yyy ./scripts/send-audit-report-whatsapp.sh "<phone_number>"

set -e

PHONE_NUMBER="${1}"
ACCESS_TOKEN="${2:-$WHATSAPP_ACCESS_TOKEN}"
PHONE_NUMBER_ID="${3:-$WHATSAPP_PHONE_NUMBER_ID}"

if [ -z "$PHONE_NUMBER" ]; then
    echo "Usage: $0 <phone_number> [access_token] [phone_number_id]"
    echo "Example: $0 \"+1234567890\" \"your_token\" \"123456789\""
    echo "Or set env vars: WHATSAPP_ACCESS_TOKEN=xxx WHATSAPP_PHONE_NUMBER_ID=yyy $0 \"+1234567890\""
    exit 1
fi

if [ -z "$ACCESS_TOKEN" ] || [ -z "$PHONE_NUMBER_ID" ]; then
    echo "❌ WhatsApp credentials not configured."
    echo "   Provide as arguments or set WHATSAPP_ACCESS_TOKEN and WHATSAPP_PHONE_NUMBER_ID env vars"
    exit 1
fi

# Create concise message for WhatsApp
MESSAGE="📋 *CoderNestHQ TypeScript Audit Report*

✅ *Status:* COMPLETED
📅 *Date:* $(date +'%B %d, %Y')

*Issues Fixed:*
1. Fixed \`createdAt\`/\`updatedAt\` type mismatch (Date vs String)
2. Fixed \`platform\` type mismatch (string vs PlatformType enum)

*File Modified:*
• \`src/components/layout/Footer.tsx\`

*Verification:* \`npx tsc --noEmit\` → No errors in Footer.tsx

Full report available in repository."

# Send via WhatsApp API
URL="https://graph.facebook.com/v20.0/${PHONE_NUMBER_ID}/messages"

PAYLOAD=$(cat <<EOF
{
  "messaging_product": "whatsapp",
  "recipient_type": "individual",
  "to": "$(echo "$PHONE_NUMBER" | sed 's/[^0-9]//g')",
  "type": "text",
  "text": { "body": $(echo "$MESSAGE" | jq -Rs .) }
}
EOF
)

echo "Sending audit report to $PHONE_NUMBER..."

RESPONSE=$(curl -s -X POST "$URL" \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d "$PAYLOAD")

if echo "$RESPONSE" | jq -e '.error' > /dev/null; then
    ERROR_MSG=$(echo "$RESPONSE" | jq -r '.error.message')
    echo "❌ Failed to send WhatsApp message: $ERROR_MSG"
    exit 1
else
    MSG_ID=$(echo "$RESPONSE" | jq -r '.messages[0].id')
    echo "✅ Audit report sent successfully via WhatsApp!"
    echo "Message ID: $MSG_ID"
fi