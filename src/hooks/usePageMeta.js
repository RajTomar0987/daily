import { useEffect } from 'react';
import { SITE_DESCRIPTION, SITE_NAME } from '../constants/site';

function upsertMeta(selector, attribute, value) {
  let element = document.head.querySelector(selector);

  if (!element) {
    element = document.createElement('meta');
    const [name, content] = attribute.split(':');
    element.setAttribute(name, content);
    document.head.appendChild(element);
  }

  element.setAttribute('content', value);
}

function upsertLink(selector, rel, href) {
  let element = document.head.querySelector(selector);

  if (!element) {
    element = document.createElement('link');
    element.setAttribute('rel', rel);
    document.head.appendChild(element);
  }

  element.setAttribute('href', href);
}

export function usePageMeta({
  title,
  description = SITE_DESCRIPTION,
  image = '/favicon.svg',
  canonicalPath = '/',
  noIndex = false
}) {
  useEffect(() => {
    const nextTitle = title ? `${title} · ${SITE_NAME}` : SITE_NAME;
    const canonicalUrl = `${window.location.origin}${canonicalPath}`;

    document.title = nextTitle;
    upsertMeta('meta[name="description"]', 'name:description', description);
    upsertMeta('meta[property="og:title"]', 'property:og:title', nextTitle);
    upsertMeta('meta[property="og:description"]', 'property:og:description', description);
    upsertMeta('meta[property="og:type"]', 'property:og:type', 'website');
    upsertMeta('meta[property="og:url"]', 'property:og:url', canonicalUrl);
    upsertMeta('meta[property="og:image"]', 'property:og:image', image.startsWith('http') ? image : `${window.location.origin}${image}`);
    upsertMeta('meta[name="twitter:card"]', 'name:twitter:card', 'summary_large_image');
    upsertMeta('meta[name="twitter:title"]', 'name:twitter:title', nextTitle);
    upsertMeta('meta[name="twitter:description"]', 'name:twitter:description', description);
    upsertMeta('meta[name="twitter:image"]', 'name:twitter:image', image.startsWith('http') ? image : `${window.location.origin}${image}`);
    upsertMeta('meta[name="robots"]', 'name:robots', noIndex ? 'noindex, nofollow' : 'index, follow');
    upsertLink('link[rel="canonical"]', 'canonical', canonicalUrl);
  }, [canonicalPath, description, image, noIndex, title]);
}
