import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export function formatDate(date: string | Date) {
    return new Intl.DateTimeFormat("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
    }).format(new Date(date));
}

export function formatPrice(price: number) {
    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
    }).format(price);
}

const BLOCKED_INJECTED_SCRIPT_MARKERS = [
    'profitableratecpmnetwork',
    'highrevenueformat',
    'stretchadjoiningperspective',
    'adsterra',
    'atoptions',
    'popunder',
    'pl31346216',
];

/** Returns markup only if it does not reference known spam ad-network injectors. */
export function sanitizeCustomMarkup(html?: string | null): string | null {
    if (!html) return null;
    const lower = html.toLowerCase();
    if (BLOCKED_INJECTED_SCRIPT_MARKERS.some((marker) => lower.includes(marker))) {
        return null;
    }
    return html;
}

/**
 * Sanitize HTML to prevent XSS attacks.
 * Allows only safe tags and attributes for content rendering.
 * Used for user-generated content that gets rendered via dangerouslySetInnerHTML.
 */
export function sanitizeHtml(html: string): string {
  if (!html) return '';

  if (typeof window === 'undefined' || typeof DOMParser === 'undefined') {
    return html
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
      .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, '')
      .replace(/<\/?(?:iframe|object|embed|applet|form|input|button|meta|link)\b[^>]*>/gi, '')
      .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
      .replace(/(href|src)\s*=\s*(['"])\s*javascript:[^'"]*\2/gi, '');
  }

  // Create a temporary DOM element to parse and sanitize
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');

  // Remove all script tags
  const scripts = doc.querySelectorAll('script');
  scripts.forEach(script => script.remove());

  // Remove all event handlers (onclick, onload, etc.)
  const allElements = doc.querySelectorAll('*');
  allElements.forEach(el => {
    Array.from(el.attributes).forEach(attr => {
      if (attr.name.startsWith('on')) {
        el.removeAttribute(attr.name);
      }
      // Remove javascript: URLs
      if (attr.name === 'href' || attr.name === 'src') {
        if (attr.value.toLowerCase().startsWith('javascript:')) {
          el.removeAttribute(attr.name);
        }
      }
    });
  });

  // Remove dangerous tags
  const dangerousTags = ['script', 'iframe', 'object', 'embed', 'applet', 'form', 'input', 'button', 'meta', 'link', 'style'];
  dangerousTags.forEach(tag => {
    const elements = doc.querySelectorAll(tag);
    elements.forEach(el => el.remove());
  });

  return doc.body.innerHTML;
}

/**
 * Allowed tags and attributes for rich text content
 */
const ALLOWED_TAGS = [
  'p', 'br', 'strong', 'b', 'em', 'i', 'u', 's', 'strike',
  'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
  'ul', 'ol', 'li',
  'a', 'img', 'blockquote', 'code', 'pre',
  'div', 'span', 'hr',
  'table', 'thead', 'tbody', 'tr', 'th', 'td',
];

const ALLOWED_ATTRIBUTES = {
  '*': ['class', 'id', 'style'],
  'a': ['href', 'title', 'target', 'rel'],
  'img': ['src', 'alt', 'title', 'width', 'height', 'loading'],
  'code': ['class'],
  'pre': ['class'],
  'th': ['scope', 'colspan', 'rowspan'],
  'td': ['colspan', 'rowspan'],
};

/**
 * Comprehensive HTML sanitizer using DOMPurify-like approach
 * Only allows safe tags and attributes
 */
export function sanitizeRichHtml(html: string): string {
  if (!html) return '';

  if (typeof window === 'undefined' || typeof DOMParser === 'undefined') {
    return html
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
      .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, '')
      .replace(/<\/?(?:iframe|object|embed|applet|form|input|button|meta|link)\b[^>]*>/gi, '')
      .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
      .replace(/(href|src)\s*=\s*(['"])\s*javascript:[^'"]*\2/gi, '');
  }

  // Use DOMParser for safe parsing
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');

  // Walk through all nodes and sanitize
  const walker = document.createTreeWalker(
    doc.body,
    NodeFilter.SHOW_ELEMENT,
    null
  );

  const nodesToRemove: Node[] = [];
  const nodesToProcess: Element[] = [];

  let node = walker.nextNode();
  while (node) {
    const element = node as Element;
    const tagName = element.tagName.toLowerCase();

    if (!ALLOWED_TAGS.includes(tagName)) {
      nodesToRemove.push(element);
    } else {
      nodesToProcess.push(element);
    }
    node = walker.nextNode();
  }

  // Remove disallowed elements (but keep their children)
  nodesToRemove.forEach(el => {
    const parent = el.parentNode;
    if (parent) {
      // Move children to parent before removing
      while (el.firstChild) {
        parent.insertBefore(el.firstChild, el);
      }
      parent.removeChild(el);
    }
  });

  // Sanitize attributes on allowed elements
  nodesToProcess.forEach(el => {
    const tagName = el.tagName.toLowerCase();
    const allowedAttrs = ALLOWED_ATTRIBUTES[tagName as keyof typeof ALLOWED_ATTRIBUTES] || ALLOWED_ATTRIBUTES['*'] || [];

    Array.from(el.attributes).forEach(attr => {
      const attrName = attr.name.toLowerCase();

      // Remove event handlers
      if (attrName.startsWith('on')) {
        el.removeAttribute(attrName);
        return;
      }

      // Remove javascript: URLs
      if ((attrName === 'href' || attrName === 'src') && attr.value.toLowerCase().startsWith('javascript:')) {
        el.removeAttribute(attrName);
        return;
      }

      // Remove disallowed attributes
      if (!allowedAttrs.includes(attrName)) {
        el.removeAttribute(attrName);
        return;
      }

      // Sanitize specific attributes
      if (attrName === 'href' && attr.value.startsWith('javascript:')) {
        el.removeAttribute('href');
      }
      if (attrName === 'target' && attr.value !== '_blank' && attr.value !== '_self' && attr.value !== '_parent' && attr.value !== '_top') {
        el.setAttribute('target', '_blank');
      }
      if (attrName === 'target' && attr.value === '_blank') {
        el.setAttribute('rel', 'noopener noreferrer');
      }
    });
  });

  return doc.body.innerHTML;
}
