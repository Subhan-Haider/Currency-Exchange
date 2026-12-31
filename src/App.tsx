import { useCallback, useEffect, useState } from 'react';
import { Header } from './components/Header';
import { CurrencyConverter } from './components/CurrencyConverter';
import { CurrencyPickerModal } from './components/CurrencyPickerModal';
import { getExchangeRates, FetchRatesResult, getPairRate } from './services/exchangeRateService';
import { TrendPreview } from './components/TrendPreview';
import { CurrencyComparison } from './components/CurrencyComparison';
import { ExchangeTools, toolFromHash } from './components/ExchangeTools';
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
  const [selectedTool, setSelectedTool] = useState(() => toolFromHash(window.location.hash));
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

  useEffect(() => {
    const handleNavigation = () => {
      setSelectedTool(toolFromHash(window.location.hash));
      setPicker(null);
      window.scrollTo({ top: 0, behavior: 'instant' });
    };
    window.addEventListener('hashchange', handleNavigation);
    return () => window.removeEventListener('hashchange', handleNavigation);
  }, []);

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
    if (selectedTool) window.location.hash = '#/';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="app-shell min-h-screen flex flex-col transition-colors">
      <Header isDarkMode={isDarkMode} onToggleTheme={() => setIsDarkMode(!isDarkMode)} inTools={selectedTool !== null} />

      {!selectedTool && <main className="flex-1 w-full max-w-5xl mx-auto px-5 sm:px-8 py-8 sm:py-14 space-y-5">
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

      {!selectedTool && picker && (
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
      <AlertToast notification={notification} onDismiss={dismissNotification}
        onViewPair={(base, target) => useConversion(base, target, Number.isFinite(amount) ? amount : 1)} />
    </div>
  );
}

export default App;
