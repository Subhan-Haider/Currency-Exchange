import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { defineConfig, type Plugin, type ResolvedConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { canonicalUrl, PAGE_IDS, type PageId, pageFromPath, SHARE_IMAGE, SITE_NAME, SITE_PAGES, structuredData } from './src/sitePages';

const port = Number(process.env.PORT) || 3000;

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[character] || character));
}

function renderPage(html: string, id: PageId | null) {
  const page = id ? SITE_PAGES[id] : null;
  const title = page?.title || 'Page not found | Currency Exchange';
  const description = page?.description || 'This page is unavailable. Return to the currency converter.';
  const url = id ? canonicalUrl(id) : null;
  const canonical = url ? `<link rel="canonical" href="${url}" />` : '';
  const ogUrl = url ? `<meta property="og:url" content="${url}" />` : '';
  const schema = id ? `<script id="site-structured-data" type="application/ld+json">${JSON.stringify(structuredData(id)).replace(/</g, '\\u003c')}</script>` : '';

  const head = [
    `<title>${escapeHtml(title)}</title>`,
    `<meta name="description" content="${escapeHtml(description)}" />`,
    `<meta name="robots" content="${id ? 'index, follow, max-image-preview:large' : 'noindex, follow'}" />`,
    canonical,
    '<meta property="og:type" content="website" />',
    `<meta property="og:site_name" content="${SITE_NAME}" />`,
    '<meta property="og:locale" content="en_US" />',
    ogUrl,
    `<meta property="og:title" content="${escapeHtml(title)}" />`,
    `<meta property="og:description" content="${escapeHtml(description)}" />`,
    `<meta property="og:image" content="${SHARE_IMAGE}" />`,
    '<meta property="og:image:width" content="1024" />',
    '<meta property="og:image:height" content="1024" />',
    '<meta property="og:image:alt" content="Globe made from country flags" />',
    '<meta name="twitter:card" content="summary" />',
    `<meta name="twitter:title" content="${escapeHtml(title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(description)}" />`,
    `<meta name="twitter:image" content="${SHARE_IMAGE}" />`,
    '<meta name="twitter:image:alt" content="Globe made from country flags" />',
    schema,
  ].filter(Boolean).join('\n    ');

  const links = PAGE_IDS.map((pageId) =>
    `<li><a href="${SITE_PAGES[pageId].path}">${escapeHtml(SITE_PAGES[pageId].name)}</a></li>`
  ).join('\n          ');
  const content = `<main class="max-w-5xl mx-auto px-5 py-12">
      <h1 class="text-3xl font-semibold">${escapeHtml(page?.name || 'Page not found')}</h1>
      <p class="mt-3">${escapeHtml(description)}</p>
      ${page ? `<p class="mt-3">${escapeHtml(page.details)}</p>` : ''}
      <nav class="mt-6" aria-label="Currency exchange pages">
        <ul class="space-y-2">
          ${links}
        </ul>
      </nav>
    </main>`;

  if (!html.includes('<!-- seo:start -->') || !html.includes('<!-- content:start -->')) {
    throw new Error('SEO template markers are missing.');
  }
  return html.replace(/\r\n/g, '\n')
    .replace(/<!-- seo:start -->[\s\S]*?<!-- seo:end -->/, `<!-- seo:start -->\n    ${head}\n    <!-- seo:end -->`)
    .replace(/<!-- content:start -->[\s\S]*?<!-- content:end -->/, `<!-- content:start -->\n    ${content}\n    <!-- content:end -->`);
}

function seoPages(): Plugin {
  let config: ResolvedConfig;
  return {
    name: 'currency-exchange-seo',
    configResolved(resolved) { config = resolved; },
    transformIndexHtml: {
      order: 'pre',
      handler(html, context) {
        const pathname = new URL(context.originalUrl || context.path, 'http://localhost').pathname;
        return renderPage(html, pageFromPath(pathname));
      },
    },
    async closeBundle() {
      if (config.command !== 'build') return;
      const output = resolve(config.root, config.build.outDir);
      const template = (await readFile(resolve(output, 'index.html'), 'utf8')).replace(/\r\n/g, '\n');
      await writeFile(resolve(output, 'index.html'), template, 'utf8');
      await Promise.all(PAGE_IDS.filter((id) => id !== 'home').map(async (id) => {
        const directory = resolve(output, SITE_PAGES[id].path.replace(/^\//, ''));
        await mkdir(directory, { recursive: true });
        await writeFile(resolve(directory, 'index.html'), renderPage(template, id), 'utf8');
      }));
      await writeFile(resolve(output, '404.html'), renderPage(template, null), 'utf8');
    },
  };
}

export default defineConfig({
  plugins: [react(), seoPages()],
  server: {
    host: '0.0.0.0',
    port,
  },
  preview: {
    host: '0.0.0.0',
    port,
  }
});
