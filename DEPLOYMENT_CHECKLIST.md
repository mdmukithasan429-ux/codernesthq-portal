# CoderNestHQ Portal — Production Deployment Checklist

## 🎯 Pre-Deployment Verification

### Code Quality & Security
- [ ] All TypeScript strict mode checks pass (`npx tsc --noEmit`)
- [ ] ESLint passes with no errors (`npm run lint`)
- [ ] No hardcoded credentials or API keys in source code
- [ ] All external brand references removed (Upwork, Fiverr, personal GitHub)
- [ ] XSS protection: `sanitizeRichHtml()` applied to all `dangerouslySetInnerHTML`
- [ ] CSRF protection: Honeypot fields on all public forms
- [ ] Rate limiting configured on all public API routes
- [ ] Security headers (CSP, HSTS, X-Frame-Options) configured in `next.config.ts`
- [ ] Middleware protecting admin routes and blocking bad bots

### Environment Configuration
- [ ] `.env.example` values copied to Vercel Environment Variables
- [ ] Critical variables set: `DATABASE_URL`, `NEXTAUTH_SECRET`, `NEXTAUTH_URL`, `RESEND_API_KEY`, `NEXT_PUBLIC_APP_URL`
- [ ] Upstash Redis credentials added for distributed rate limiting
- [ ] QStash tokens configured for background workflows
- [ ] Stripe keys configured (if payments active)
- [ ] Google OAuth credentials added (if using Google Sign-In)
- [ ] SMTP fallback configured
- [ ] Admin email set (`ADMIN_EMAIL=contact@codernesthq.online`)

### Database & Infrastructure
- [ ] MongoDB Atlas cluster running with proper IP whitelist (0.0.0.0/0 for Vercel)
- [ ] Database user has read/write permissions
- [ ] Prisma schema pushed to production (`npx prisma db push`)
- [ ] Indexes created for frequently queried fields
- [ ] Backup strategy configured in MongoDB Atlas

### Lead Collection & Email Workflows
- [ ] Contact form submits to `/api/contact` with validation
- [ ] Lead capture creates record in `Lead` collection
- [ ] Auto-confirmation email sent to prospect
- [ ] Admin notification email sent to `ADMIN_EMAIL`
- [ ] Onboarding workflow triggered via QStash (48-hour follow-up)
- [ ] Rate limiting: 3 req/min per IP on contact/lead endpoints
- [ ] Honeypot bot protection on LeadForm component

### SEO & Performance
- [ ] `sitemap.ts` generating valid XML with all routes
- [ ] `robots.ts` allowing crawlers, blocking admin/api
- [ ] `manifest.json` for PWA support
- [ ] Open Graph / Twitter Card metadata on all pages
- [ ] JSON-LD structured data on all major pages (Home, Services, About, Contact, Portfolio, Pricing)
- [ ] Images optimized with Next.js Image component (AVIF/WebP)
- [ ] Code splitting via dynamic imports and `modularizeImports`
- [ ] ISR revalidation set to 24h for marketing pages
- [ ] Core Web Vitals monitoring via `@vercel/speed-insights`

### Domain & DNS
- [ ] Primary domain: `codernesthq.online`
- [ ] DNS A record pointing to Vercel (76.76.21.21)
- [ ] DNS CNAME for `www` → `cname.vercel-dns.com`
- [ ] SSL certificate auto-provisioned by Vercel
- [ ] `NEXTAUTH_URL=https://codernesthq.online` and `NEXT_PUBLIC_APP_URL=https://codernesthq.online`

### Admin Panel & CMS
- [ ] Admin routes protected by middleware (SUPER_ADMIN/EMPLOYEE roles)
- [ ] Case Studies CMS: create/edit/delete/feature toggle working
- [ ] Blog CMS: create/edit/publish with SEO fields
- [ ] Portfolio images upload via Vercel Blob
- [ ] Image Studio upload/processing endpoints working
- [ ] Pricing plans manageable via admin

### Analytics & Monitoring
- [ ] Vercel Analytics enabled
- [ ] Vercel Speed Insights enabled
- [ ] Google Analytics 4 configured (GA_MEASUREMENT_ID)
- [ ] Meta Pixel configured (if using Facebook ads)
- [ ] Error tracking (consider Sentry integration)

### Legal & Compliance
- [ ] Privacy Policy page accessible at `/privacy-policy`
- [ ] Terms & Conditions page accessible at `/terms-and-conditions`
- [ ] Cookie consent banner (if using analytics/ads)
- [ ] Contact information accurate in footer

---

## 🚀 Deployment Steps

### 1. Push to GitHub (Private Repo)
```bash
git init
git add .
git commit -m "Production-ready CoderNestHQ Portal"
git branch -M main
git remote add origin https://github.com/your-org/codernesthq-portal.git
git push -u origin main
```

### 2. Connect to Vercel
- Import the GitHub repository in Vercel
- Configure Environment Variables from `.env.example`
- Set Framework Preset: Next.js
- Build Command: `npm run build`
- Output Directory: `.next`

### 3. First Deployment
- Deploy preview branch first to verify
- Check all routes load without 500 errors
- Test contact form submission
- Verify admin login works

### 4. Custom Domain
- Add `codernesthq.online` in Vercel Domains
- Configure DNS records as above
- Wait for SSL provisioning

### 5. Post-Launch Verification
- [ ] Homepage loads with all sections
- [ ] Contact form submits → lead created → emails sent
- [ ] Admin panel accessible at `/admin`
- [ ] Case Studies CMS features toggle works
- [ ] Image Studio uploads to Vercel Blob
- [ ] Sitemap accessible at `/sitemap.xml`
- [ ] Robots.txt accessible at `/robots.txt`
- [ ] Manifest accessible at `/manifest.json`
- [ ] Social sharing works (Open Graph tags)

---

## 📋 Environment Variables Reference

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | ✅ | MongoDB Atlas connection string |
| `MONGODB_URI` | ✅ | Legacy Mongoose connection |
| `NEXTAUTH_SECRET` | ✅ | 32-char random string |
| `NEXTAUTH_URL` | ✅ | `https://codernesthq.online` |
| `RESEND_API_KEY` | ✅ | Transactional email API key |
| `NEXT_PUBLIC_APP_URL` | ✅ | `https://codernesthq.online` |
| `ADMIN_EMAIL` | ✅ | `contact@codernesthq.online` |
| `UPSTASH_REDIS_REST_URL` | ✅ | For Edge rate limiting |
| `UPSTASH_REDIS_REST_TOKEN` | ✅ | For Edge rate limiting |
| `QSTASH_TOKEN` | ✅ | Background workflow queue |
| `QSTASH_CURRENT_SIGNING_KEY` | ✅ | Inbound signature verification |
| `STRIPE_SECRET_KEY` | ⭕ | If payments enabled |
| `STRIPE_WEBHOOK_SECRET` | ⭕ | If webhooks enabled |
| `GOOGLE_CLIENT_ID` | ⭕ | If Google OAuth enabled |
| `GOOGLE_CLIENT_SECRET` | ⭕ | If Google OAuth enabled |
| `SMTP_HOST` | ⭕ | Fallback email |
| `SMTP_PORT` | ⭕ | Fallback email |
| `SMTP_USER` | ⭕ | Fallback email |
| `SMTP_PASS` | ⭕ | Fallback email |
| `OPENAI_API_KEY` | ⭕ | AI features |
| `UPWORK_API_KEY` | ⭕ | Upwork integration |
| `UPWORK_API_SECRET` | ⭕ | Upwork integration |

---

## 🔒 Security Hardening Notes

1. **Never commit `.env.local` or `.env.production`** to version control
2. **Rotate secrets** quarterly: NEXTAUTH_SECRET, API keys, webhook secrets
3. **Monitor Vercel Function logs** for rate limit hits and errors
4. **Enable Vercel Firewall** for additional DDoS protection
5. **Review CSP violations** in browser console after launch
6. **Audit admin access** monthly - remove unused accounts

---

## 📞 Support Contacts

- **Technical Lead**: [Your Name/Team]
- **Vercel Support**: vercel.com/support
- **MongoDB Atlas Support**: cloud.mongodb.com/support
- **Resend Support**: resend.com/support
- **Upstash Support**: console.upstash.com/support

---

*Last Updated: 2024-12-17*
*Version: 1.0.0 - Production Ready*