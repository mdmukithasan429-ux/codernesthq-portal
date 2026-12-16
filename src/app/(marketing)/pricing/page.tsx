import { Metadata } from 'next';
import { getCachedPricingPlans } from '@/lib/cache/cached-queries';
import UniversalPricingSection from '@/components/pricing/UniversalPricingSection';
import Script from 'next/script';

export const metadata: Metadata = {
  title: 'Transparent Pricing & Retainers | CoderNestHQ',
  description: 'Enterprise dual-mode pricing engine for Software Development and Photo Editing services. Transparent hourly rates and fixed milestone retainers.',
  openGraph: {
    title: 'Transparent Pricing & Retainers | CoderNestHQ',
    description: 'Enterprise dual-mode pricing engine for Software Development and Photo Editing services. Transparent hourly rates and fixed milestone retainers.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Transparent Pricing & Retainers | CoderNestHQ',
    description: 'Enterprise dual-mode pricing engine for Software Development and Photo Editing services. Transparent hourly rates and fixed milestone retainers.',
  }
};

// Incremental Static Regeneration (ISR) - Cache on global Edge CDN for 24h (stale-while-revalidate)
export const revalidate = 86400;

const SITE_URL = process.env.NEXT_PUBLIC_APP_URL ?? "https://codernesthq.online";

// Pricing JSON-LD structured data for Google rich results
const pricingJsonLd = {
  "@context": "https://schema.org",
  "@type": "PriceSpecification",
  name: "CoderNestHQ Pricing",
  description: "Transparent pricing for software development and image processing services.",
  priceCurrency: "USD",
  minPrice: "0.20",
  maxPrice: "5000",
  eligibleTransactionVolume: {
    "@type": "PriceSpecification",
    priceCurrency: "USD",
    price: "0.20"
  },
  validFrom: "2024-01-01T00:00:00Z",
  provider: {
    "@type": "Organization",
    name: "CoderNestHQ",
    url: SITE_URL,
    logo: `${SITE_URL}/favicon.ico`
  }
};

export default async function PricingPage() {
  const plans = await getCachedPricingPlans();

  return (
    <main className="relative min-h-screen overflow-hidden pt-28 pb-24 bg-[#050505]">
      {/* Pricing JSON-LD structured data for Google rich results */}
      <Script
        id="pricing-json-ld"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(pricingJsonLd) }}
      />
      <UniversalPricingSection
        plans={plans}
        initialCategory="SOFTWARE_DEV"
        initialModel="FIXED_PACKAGE"
        title="Transparent, Value-Driven Pricing"
        subtitle="Choose your discipline and billing model below. No surprises, no hidden retainers."
      />
    </main>
  );
}
