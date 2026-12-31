export const SITE_ORIGIN = 'https://exchange.subhan.tech';
export const SITE_NAME = 'Currency Exchange';
export const SHARE_IMAGE = SITE_ORIGIN + '/flag-globe.png';

export const SITE_PAGES = {
  home: {
    path: '/',
    name: 'Currency converter',
    title: 'Currency Converter & Exchange Rates | Currency Exchange',
    description: 'Convert 55 currencies including USD, CAD, EUR and GBP. Compare current exchange rates, explore historical charts and calculate international spending.',
    details: 'Enter an amount, choose one of 55 currencies, compare the same amount in multiple currencies and explore reference rates over 7, 30 or 90 days.',
  },
  fee: {
    path: '/tools/fee-calculator/',
    name: 'Fee calculator',
    title: 'Currency Exchange Fee Calculator | Currency Exchange',
    description: 'Calculate how much currency you receive after percentage-based and fixed exchange fees. Compare total fees, the amount exchanged and the final result.',
    details: 'Choose your source and destination currencies, enter the amount, then set a percentage fee and any fixed commission to estimate the final converted amount.',
  },
  travel: {
    path: '/tools/travel-mode/',
    name: 'Travel mode',
    title: 'Travel Currency Converter & Price Calculator | Currency Exchange',
    description: 'Convert shopping and travel prices abroad into your home currency using current exchange rates. Choose a destination currency and check prices quickly.',
    details: 'Select your home currency and travel destination currency, then enter a local price to estimate how much it costs at home.',
  },
  alerts: {
    path: '/tools/rate-alerts/',
    name: 'Rate alerts',
    title: 'Currency Exchange Rate Alerts | Currency Exchange',
    description: 'Set target exchange rate alerts for currency pairs, monitor rates above or below a chosen threshold and receive notifications while the site is open.',
    details: 'Create, pause or resume custom rate alerts. The site checks updated rates while it is open and can notify you when a selected target is reached.',
  },
  favorites: {
    path: '/tools/favorites/',
    name: 'Favorites',
    title: 'Favorite Currencies & Quick Conversions | Currency Exchange',
    description: 'Save and manage your favorite currencies for quick access to currency conversion, searchable currency pickers and exchange rate comparisons.',
    details: 'Build a personal currency shortlist and open a saved currency directly in the converter. Favorites are saved on the current device.',
  },
  history: {
    path: '/tools/conversion-history/',
    name: 'Conversion history',
    title: 'Currency Conversion History | Currency Exchange',
    description: 'View and reuse recent currency conversions, including previous amounts, exchange rates and converted values saved on your device.',
    details: 'Review up to 50 recent calculations, restore a currency pair and amount or remove individual history records. Your history is stored locally.',
  },
  historical: {
    path: '/tools/historical-converter/',
    name: 'Historical converter',
    title: 'Historical Currency Converter & Past Exchange Rates | Currency Exchange',
    description: 'Convert currencies using historical reference exchange rates for a selected date. Check the latest published observation on or before that date.',
    details: 'Choose a currency pair, date and amount to calculate a historical conversion using the latest available published reference rate and its observation date.',
  },
} as const;

export type PageId = keyof typeof SITE_PAGES;
export type ToolId = Exclude<PageId, 'home'>;

export const PAGE_IDS = Object.keys(SITE_PAGES) as PageId[];

export function pageFromPath(pathname: string): PageId | null {
  const normalized = pathname.replace(/\/index\.html$/, '/').replace(/\/+$/, '') + '/';
  const canonical = PAGE_IDS.find((id) => SITE_PAGES[id].path === normalized);
  if (canonical) return canonical;
  if (normalized === '/tools/') return 'fee';
  const alias = normalized.match(/^\/tools\/([^/]+)\/$/)?.[1];
  return alias && PAGE_IDS.some((id) => id !== 'home' && id === alias) ? alias as ToolId : null;
}

export function pageFromLocation(pathname: string, hash: string): PageId | null {
  if (hash === '#/tools' || hash === '#/tools/') return 'fee';
  if (hash.startsWith('#/tools/')) return pageFromPath(hash.slice(1));
  if (hash === '#alerts') return 'alerts';
  if (hash === '#/' || hash === '#converter' || hash === '#market' || hash === '#export') return 'home';
  return pageFromPath(pathname);
}

export function canonicalUrl(id: PageId) {
  return SITE_ORIGIN + SITE_PAGES[id].path;
}

export function structuredData(id: PageId) {
  const page = SITE_PAGES[id];
  const url = canonicalUrl(id);
  const website = {
    '@type': 'WebSite',
    '@id': SITE_ORIGIN + '/#website',
    name: SITE_NAME,
    url: SITE_ORIGIN + '/',
    inLanguage: 'en',
  };
  const webpage = {
    '@type': 'WebPage',
    '@id': url + '#webpage',
    url,
    name: page.title,
    description: page.description,
    isPartOf: { '@id': website['@id'] },
    inLanguage: 'en',
  };
  const graph: object[] = [website, webpage];

  if (id === 'home') {
    graph.push({
      '@type': 'WebApplication',
      '@id': url + '#application',
      name: SITE_NAME,
      url,
      description: page.description,
      applicationCategory: 'FinanceApplication',
      operatingSystem: 'Web browser',
      isAccessibleForFree: true,
    });
  } else {
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Currency converter', item: SITE_ORIGIN + '/' },
        { '@type': 'ListItem', position: 2, name: page.name, item: url },
      ],
    });
  }
  return { '@context': 'https://schema.org', '@graph': graph };
}
