# Add WhatsApp/SMS Channel for +8801302522870

## Option 1: Run via Prisma (when workspace ready)

```bash
cd /Users/tushar/Documents/02_Professional/codernest-portal
npx tsx scripts/add-whatsapp-channel.ts
```

---

## Option 2: Direct MongoDB Shell (run now)

Open **MongoDB Compass** or **mongosh** and run:

```javascript
// Connect to your MongoDB database
use codernesthq

// Add WhatsApp Channel
db.AlertChannel.insertOne({
  platform: "WHATSAPP",
  identifier: "+8801302522870",
  label: "Admin WhatsApp (Personal)",
  order: 0,
  isActive: true,
  isVerified: true,
  otpHash: null,
  otpExpiresAt: null,
  createdAt: new Date(),
  updatedAt: new Date()
});

// Add SMS Channel
db.AlertChannel.insertOne({
  platform: "SMS",
  identifier: "+8801302522870",
  label: "Admin SMS (Personal)",
  order: 0,
  isActive: true,
  isVerified: true,
  otpHash: null,
  otpExpiresAt: null,
  createdAt: new Date(),
  updatedAt: new Date()
});

// Verify
db.AlertChannel.find({ identifier: "+8801302522870" }).pretty()
```

---

## Option 3: MongoDB Compass GUI

1. Open **MongoDB Compass**
2. Connect to your cluster
3. Select database: `codernesthq`
4. Select collection: `AlertChannel`
5. Click **"Insert Document"**
6. Paste each document:

**Document 1 (WhatsApp):**
```json
{
  "platform": "WHATSAPP",
  "identifier": "+8801302522870",
  "label": "Admin WhatsApp (Personal)",
  "order": 0,
  "isActive": true,
  "isVerified": true,
  "otpHash": null,
  "otpExpiresAt": null
}
```

**Document 2 (SMS):**
```json
{
  "platform": "SMS",
  "identifier": "+8801302522870",
  "label": "Admin SMS (Personal)",
  "order": 0,
  "isActive": true,
  "isVerified": true,
  "otpHash": null,
  "otpExpiresAt": null
}
```

---

## After Adding:

1. **Refresh** `/admin/settings/alerts` - you'll see both channels
2. **Configure WhatsApp Gateway** (click "Gateway API & Bot Setup" button):
   - Add **WhatsApp Access Token** (from Meta Developer Console)
   - Add **WhatsApp Phone Number ID**
3. **Test**: Click "Send Test Alert" → message arrives on WhatsApp

---

## Expected Result in Admin Panel:

| Platform | Identifier | Label | Status |
|----------|------------|-------|--------|
| 📱 WhatsApp | +8801302522870 | Admin WhatsApp (Personal) | ✅ Active & Verified |
| 📨 SMS | +8801302522870 | Admin SMS (Personal) | ✅ Active & Verified |

Both will show **green "Active" badge** and toggle switch **ON**.