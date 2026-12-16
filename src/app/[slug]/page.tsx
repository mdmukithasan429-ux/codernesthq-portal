import { getDynamicPageBySlug } from '@/lib/actions/pages.actions';
import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import { sanitizeRichHtml } from '@/lib/utils';

// Incremental Static Regeneration (ISR) - Cache on global Edge CDN for 24h (stale-while-revalidate)
export const revalidate = 86400;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  if (slug.includes('.') || slug.startsWith('_')) {
    return { title: 'Not Found' };
  }
  const res = await getDynamicPageBySlug(slug);
  
  if (!res.success || !res.data || !res.data.isPublished) {
    return { title: 'Not Found' };
  }

  return {
    title: res.data.metaTitle || res.data.title,
    description: res.data.metaDesc || `View ${res.data.title}`,
    keywords: res.data.keywords ? res.data.keywords.split(',').map((k: string) => k.trim()) : undefined,
  };
}

export default async function DynamicCatchAllPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (slug.includes('.') || slug.startsWith('_')) {
    notFound();
  }
  const res = await getDynamicPageBySlug(slug);

  // Return 404 if page doesn't exist or isn't published
  if (!res.success || !res.data || !res.data.isPublished) {
    notFound();
  }

  const { htmlContent, cssContent, jsContent } = res.data;

  // Sanitize admin-controlled content to prevent XSS
  const sanitizedHtml = htmlContent ? sanitizeRichHtml(htmlContent) : '';
  // Note: CSS and JS are admin-controlled but we should be cautious
  // In production, consider using a stricter CSP and avoiding inline scripts/styles

  return (
    <>
      {cssContent && (
        <style dangerouslySetInnerHTML={{ __html: cssContent }} />
      )}

      {/*
        Warning: dangerouslySetInnerHTML is required here to render the raw HTML.
        Content is sanitized to prevent XSS attacks.
      */}
      {sanitizedHtml && (
        <div className="prose dark:prose-invert max-w-none" dangerouslySetInnerHTML={{ __html: sanitizedHtml }} />
      )}

      {jsContent && (
        <script dangerouslySetInnerHTML={{ __html: jsContent }} />
      )}
    </>
  );
}
