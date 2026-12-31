import { canonicalUrl, PageId, SHARE_IMAGE, SITE_NAME, SITE_PAGES, structuredData } from './sitePages';

function setMeta(attribute: 'name' | 'property', key: string, content: string) {
  let element = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }
  element.content = content;
}

export function updatePageMetadata(id: PageId | null) {
  const page = id ? SITE_PAGES[id] : null;
  const title = page?.title || 'Page not found | Currency Exchange';
  const description = page?.description || 'This page is unavailable. Return to the currency converter.';
  document.title = title;
  setMeta('name', 'description', description);
  setMeta('name', 'robots', id ? 'index, follow, max-image-preview:large' : 'noindex, follow');
  setMeta('property', 'og:title', title);
  setMeta('property', 'og:description', description);
  setMeta('property', 'og:site_name', SITE_NAME);
  setMeta('property', 'og:image', SHARE_IMAGE);
  setMeta('name', 'twitter:title', title);
  setMeta('name', 'twitter:description', description);
  setMeta('name', 'twitter:image', SHARE_IMAGE);

  const existingCanonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  const existingSchema = document.getElementById('site-structured-data');
  if (!id) {
    existingCanonical?.remove();
    existingSchema?.remove();
    document.head.querySelector('meta[property="og:url"]')?.remove();
    return;
  }

  const url = canonicalUrl(id);
  const canonical = existingCanonical || document.createElement('link');
  canonical.rel = 'canonical';
  canonical.href = url;
  if (!existingCanonical) document.head.appendChild(canonical);
  setMeta('property', 'og:url', url);

  const schema = existingSchema || document.createElement('script');
  schema.id = 'site-structured-data';
  schema.setAttribute('type', 'application/ld+json');
  schema.textContent = JSON.stringify(structuredData(id));
  if (!existingSchema) document.head.appendChild(schema);
}
