import { prisma } from '@/lib/prisma';
import ContactClient from '@/components/marketing/ContactClient';
import Script from 'next/script';

export const revalidate = 60; // Cache for 60 seconds

const SITE_URL = process.env.NEXT_PUBLIC_APP_URL ?? "https://codernesthq.online";

// ContactPage JSON-LD structured data for Google rich results
const contactJsonLd = {
  "@context": "https://schema.org",
  "@type": "ContactPage",
  name: "Contact CoderNestHQ",
  description: "Get in touch with CoderNestHQ for software development, AI integration, and image processing services.",
  mainEntity: {
    "@type": "Organization",
    name: "CoderNestHQ",
    url: SITE_URL,
    logo: `${SITE_URL}/favicon.ico`,
    contactPoint: {
      "@type": "ContactPoint",
      telephone: "+880-1302522870",
      contactType: "customer service",
      availableLanguage: "English",
      areaServed: "Worldwide",
      hoursAvailable: {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
        opens: "09:00",
        closes: "18:00",
        timeZone: "UTC+6"
      }
    },
    address: {
      "@type": "PostalAddress",
      addressCountry: "BD",
      addressRegion: "Bangladesh"
    },
    email: "contact@codernesthq.online"
  }
};

export default async function ContactPage() {
  let settings = null;
  try {
    settings = await prisma.systemSettings.findUnique({ where: { id: 'global_settings' } });
  } catch (error) {
    // ignore
  }

  return (
    <>
      <Script
        id="contact-json-ld"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(contactJsonLd) }}
      />
      <ContactClient settings={settings} />
    </>
  );
}
