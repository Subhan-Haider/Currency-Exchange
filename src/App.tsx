import { useCallback, useEffect, useState, type MouseEvent } from 'react';
import { Header } from './components/Header';
import { CurrencyConverter } from './components/CurrencyConverter';
import { CurrencyPickerModal } from './components/CurrencyPickerModal';
import { getExchangeRates, FetchRatesResult, getPairRate } from './services/exchangeRateService';
import { TrendPreview } from './components/TrendPreview';
import { CurrencyComparison } from './components/CurrencyComparison';
import { ExchangeTools } from './components/ExchangeTools';
import { pageFromLocation, PageId, SITE_PAGES } from './sitePages';
import { updatePageMetadata } from './pageMetadata';
import { AlertToast } from './components/AlertToast';
import { useCurrencyPreferences } from './services/currencyPreferences';
import { useRateAlerts } from './services/useRateAlerts';

export function App() {
  const [amountStr, setAmountStr] = useState('1');
  const [baseCurrency, setBaseCurrency] = useState('USD');
  const [targetCurrency, setTargetCurrency] = useState('CAD');
  const [quote, setQuote] = useState<FetchRatesResult | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [picker, setPicker] = useState<'base' | 'target' | null>(null);
  const [pageId, setPageId] = useState(() => pageFromLocation(window.location.pathname, window.location.hash));
  const selectedTool = pageId && pageId !== 'home' ? pageId : null;
  const [isDarkMode, setIsDarkMode] = useState(() =>
    window.matchMedia('(prefers-color-scheme: dark)').matches
  );
  const { favorites, toggleFavorite, history, setHistory } = useCurrencyPreferences();
  const { alerts, addAlert, removeAlert, toggleAlert, notification, dismissNotification } = useRateAlerts(quote);

  const loadRates = useCallback(async (forceRefresh = false) => {
    setIsRefreshing(true);
    try {
      setQuote(await getExchangeRates('USD', forceRefresh));
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadRates();
    const interval = window.setInterval(() => { void loadRates(); }, 15 * 60 * 1000);
    return () => window.clearInterval(interval);
  }, [loadRates]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDarkMode);
  }, [isDarkMode]);

  const navigate = useCallback((id: PageId) => {
    const path = SITE_PAGES[id].path;
    if (window.location.pathname !== path || window.location.hash) {
      window.history.pushState(null, '', path);
    }
    setPageId(id);
    setPicker(null);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  useEffect(() => {
    const handleNavigation = () => {
      const id = pageFromLocation(window.location.pathname, window.location.hash);
      if (id && (window.location.pathname !== SITE_PAGES[id].path || window.location.hash.startsWith('#/') ||
          ['#alerts', '#converter', '#market', '#export'].includes(window.location.hash))) {
        window.history.replaceState(null, '', SITE_PAGES[id].path + window.location.search);
      }
      setPageId(id);
      setPicker(null);
      window.scrollTo({ top: 0, behavior: 'instant' });
    };
    handleNavigation();
    window.addEventListener('hashchange', handleNavigation);
    window.addEventListener('popstate', handleNavigation);
    return () => {
      window.removeEventListener('hashchange', handleNavigation);
      window.removeEventListener('popstate', handleNavigation);
    };
  }, []);

  useEffect(() => { updatePageMetadata(pageId); }, [pageId]);

  const handleInternalLink = (event: MouseEvent<HTMLDivElement>) => {
    if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const anchor = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href]') : null;
    if (!anchor || anchor.hasAttribute('download') || (anchor.target && anchor.target !== '_self')) return;
    const url = new URL(anchor.href);
    if (url.origin !== window.location.origin || url.search || url.hash) return;
    const id = pageFromLocation(url.pathname, '');
    if (!id) return;
    event.preventDefault();
    navigate(id);
  };

  const rate = quote ? getPairRate(quote.rates, baseCurrency, targetCurrency) : null;
  const amount = Number(amountStr);
  const isFallback = !!quote?.isFallback;

  useEffect(() => {
    if (amountStr === '' || !Number.isFinite(amount) || amount <= 0 || rate === null) return;
    const timer = window.setTimeout(() => {
      const record = {
        id: (crypto.randomUUID?.() ?? 'conversion-' + Date.now() + '-' + Math.random().toString(36).slice(2)), base: baseCurrency, target: targetCurrency,
        amount, rate, isFallback, timestamp: new Date().toISOString(),
      };
      setHistory((previous) => {
        const last = previous[0];
        if (last && last.base === record.base && last.target === record.target && last.amount === record.amount && last.rate === record.rate && last.isFallback === record.isFallback) return previous;
        return [record, ...previous].slice(0, 50);
      });
    }, 900);
    return () => window.clearTimeout(timer);
  }, [amountStr, amount, rate, baseCurrency, targetCurrency, isFallback, setHistory]);

  const handleSwap = () => {
    setBaseCurrency(targetCurrency);
    setTargetCurrency(baseCurrency);
  };

  const handleSelect = (code: string) => {
    if (picker === 'base') {
      if (code === targetCurrency) handleSwap();
      else setBaseCurrency(code);
    } else if (picker === 'target') {
      if (code === baseCurrency) handleSwap();
      else setTargetCurrency(code);
    }
  };

  const useConversion = (base: string, target: string, value: number) => {
    setBaseCurrency(base);
    setTargetCurrency(target);
    setAmountStr(String(value));
    if (pageId !== 'home') navigate('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="app-shell min-h-screen flex flex-col transition-colors" onClick={handleInternalLink}>
      <Header isDarkMode={isDarkMode} onToggleTheme={() => setIsDarkMode(!isDarkMode)} inTools={selectedTool !== null} />

      {pageId === 'home' && <main className="flex-1 w-full max-w-5xl mx-auto px-5 sm:px-8 py-8 sm:py-14 space-y-5">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
          <CurrencyConverter
            amountStr={amountStr}
            onAmountChange={setAmountStr}
            baseCurrency={baseCurrency}
            targetCurrency={targetCurrency}
            onSwap={handleSwap}
            onOpenPicker={setPicker}
            rate={rate}
            isRefreshing={isRefreshing}
            onRefresh={() => loadRates(true)}
            lastUpdated={quote?.lastUpdated || ''}
            isFallback={isFallback}
          />
          <TrendPreview baseCurrency={baseCurrency} targetCurrency={targetCurrency} />
        </div>

        <CurrencyComparison
          baseCurrency={baseCurrency}
          amount={Number.isFinite(amount) ? amount : 0}
          rates={quote?.rates || {}}
          onSelectTarget={setTargetCurrency}
        />
      </main>}

      {pageId === 'home' && picker && (
        <CurrencyPickerModal
          isOpen
          onClose={() => setPicker(null)}
          selectedCode={picker === 'base' ? baseCurrency : targetCurrency}
          onSelect={handleSelect}
          title={picker === 'base' ? 'Convert from' : 'Convert to'}
          favorites={favorites}
          onToggleFavorite={toggleFavorite}
        />
      )}
      {selectedTool && (
        <ExchangeTools
          base={baseCurrency}
          target={targetCurrency}
          amount={Number.isFinite(amount) && amount >= 0 ? amount : 0}
          selected={selectedTool}
          rates={quote?.rates || {}}
          isFallback={isFallback}
          favorites={favorites}
          onToggleFavorite={toggleFavorite}
          history={history}
          onDeleteHistory={(id) => setHistory((previous) => previous.filter((entry) => entry.id !== id))}
          onClearHistory={() => setHistory([])}
          alerts={alerts}
          onAddAlert={addAlert}
          onRemoveAlert={removeAlert}
          onToggleAlert={toggleAlert}
          onUseConversion={useConversion}
        />
      )}
      {pageId === null && (
        <main className="flex-1 max-w-2xl w-full mx-auto px-5 py-14">
          <section className="premium-panel">
            <h1 className="text-2xl font-semibold">Page not found</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-3 mb-5">This page is unavailable. Return to the currency converter.</p>
            <a href={SITE_PAGES.home.path} className="primary-button">Back to converter</a>
          </section>
        </main>
      )}
      <AlertToast notification={notification} onDismiss={dismissNotification}
        onViewPair={(base, target) => useConversion(base, target, Number.isFinite(amount) ? amount : 1)} />
    </div>
  );
}

export default App;
