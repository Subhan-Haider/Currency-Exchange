import { useState, useEffect, useCallback, useMemo } from 'react';
import { Header } from './components/Header';
import { CurrencyConverter } from './components/CurrencyConverter';
import { FeaturedPairs } from './components/FeaturedPairs';
import { TrendPreview } from './components/TrendPreview';
import { RatesTable } from './components/RatesTable';
import { CurrencyPickerModal } from './components/CurrencyPickerModal';
import { AlertsModal } from './components/AlertsModal';
import { AlertToast } from './components/AlertToast';
import { InstallAppModal } from './components/InstallAppModal';
import { SitemapModal } from './components/SitemapModal';
import { getExchangeRates, formatRate } from './services/exchangeRateService';
import {
  loadSavedAlerts,
  saveAlerts,
  loadSavedNotifications,
  saveNotifications,
  playAlertChime,
  triggerSystemNotification
} from './services/alertService';
import { RateAlert, AlertNotification } from './types';
import { ArrowLeftRight, TableProperties } from 'lucide-react';

export function App() {
  // App state
  const [baseCurrency, setBaseCurrency] = useState<string>('USD');
  const [targetCurrency, setTargetCurrency] = useState<string>('CAD'); // Default USD to CAD per user request!
  const [rates, setRates] = useState<Record<string, number>>({});
  const [lastUpdated, setLastUpdated] = useState<string>('');
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [isFallback, setIsFallback] = useState<boolean>(false);

  // Alerts & Notifications state
  const [alerts, setAlerts] = useState<RateAlert[]>(() => loadSavedAlerts());
  const [notifications, setNotifications] = useState<AlertNotification[]>(() => loadSavedNotifications());
  const [activeToast, setActiveToast] = useState<AlertNotification | null>(null);
  const [isAlertsModalOpen, setIsAlertsModalOpen] = useState<boolean>(false);
  const [modalDefaultBase, setModalDefaultBase] = useState<string>('USD');
  const [modalDefaultTarget, setModalDefaultTarget] = useState<string>('CAD');

  // PWA Install Prompt state
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstallModalOpen, setIsInstallModalOpen] = useState<boolean>(false);
  const [isSitemapOpen, setIsSitemapOpen] = useState<boolean>(false);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);
  
  // Theme state
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });

  // Favorites state
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('currency_favs');
      return saved ? JSON.parse(saved) : ['USD', 'CAD', 'EUR', 'GBP', 'JPY'];
    } catch {
      return ['USD', 'CAD', 'EUR', 'GBP', 'JPY'];
    }
  });

  // Active section tab
  const [activeTab, setActiveTab] = useState<'all' | 'converter' | 'market'>('all');

  // Currency Picker Modal state
  const [pickerConfig, setPickerConfig] = useState<{
    isOpen: boolean;
    type: 'base' | 'target' | 'tableBase';
  }>({
    isOpen: false,
    type: 'base',
  });

  // Theme effect
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  // Persist alerts and notifications
  useEffect(() => {
    saveAlerts(alerts);
  }, [alerts]);

  useEffect(() => {
    saveNotifications(notifications);
  }, [notifications]);

  // Calculate pair rate helper
  const calculatePairRate = useCallback((base: string, target: string, rateMap: Record<string, number>, currentBaseCode: string): number => {
    if (base === target) return 1.0;
    if (base === currentBaseCode && rateMap[target]) return rateMap[target];
    if (target === currentBaseCode && rateMap[base]) return rateMap[base] > 0 ? 1 / rateMap[base] : 1.0;
    const baseVal = rateMap[base] || 1.0;
    const targetVal = rateMap[target] || 1.0;
    return baseVal > 0 ? targetVal / baseVal : 1.0;
  }, []);

  // Check rate alerts when rates update
  const checkRateAlerts = useCallback((currentRates: Record<string, number>, baseCode: string) => {
    if (Object.keys(currentRates).length === 0) return;

    setAlerts((prevAlerts) => {
      let updated = false;
      const newAlerts = [...prevAlerts];
      const newlyTriggered: AlertNotification[] = [];

      newAlerts.forEach((alert, index) => {
        if (!alert.isActive) return;

        const rate = calculatePairRate(alert.base, alert.target, currentRates, baseCode);
        if (rate <= 0) return;

        const isTriggered =
          (alert.condition === 'above' && rate >= alert.targetRate) ||
          (alert.condition === 'below' && rate <= alert.targetRate);

        // Check if recently triggered (prevent spamming same rate within 1 hour)
        const recentTrigger = alert.triggeredAt
          ? Date.now() - new Date(alert.triggeredAt).getTime() < 60 * 60 * 1000
          : false;

        if (isTriggered && !recentTrigger) {
          updated = true;
          newAlerts[index] = {
            ...alert,
            triggeredAt: new Date().toISOString(),
            lastTriggeredRate: rate,
          };

          const notification: AlertNotification = {
            id: `notif-${Date.now()}-${alert.id}`,
            alertId: alert.id,
            base: alert.base,
            target: alert.target,
            condition: alert.condition,
            targetRate: alert.targetRate,
            currentRate: rate,
            timestamp: new Date().toISOString(),
            read: false,
            note: alert.note,
          };

          newlyTriggered.push(notification);
        }
      });

      if (newlyTriggered.length > 0) {
        setNotifications((prev) => [...newlyTriggered, ...prev]);
        setActiveToast(newlyTriggered[0]);
        playAlertChime();
        const first = newlyTriggered[0];
        triggerSystemNotification(
          `Exchange Alert: ${first.base} to ${first.target}`,
          `Hit ${first.currentRate.toFixed(4)} (${first.condition === 'above' ? '≥' : '≤'} target ${first.targetRate})`
        );
      }

      return updated ? newAlerts : prevAlerts;
    });
  }, [calculatePairRate]);

  // Fetch rates
  const loadRates = useCallback(async (base: string = 'USD') => {
    setIsRefreshing(true);
    try {
      const result = await getExchangeRates(base);
      setRates(result.rates);
      setLastUpdated(result.lastUpdated);
      setIsFallback(!!result.isFallback);
      checkRateAlerts(result.rates, base);
    } catch (e) {
      console.error('Failed to load rates', e);
    } finally {
      setIsRefreshing(false);
    }
  }, [checkRateAlerts]);

  // Initial load
  useEffect(() => {
    loadRates(baseCurrency);
  }, [baseCurrency, loadRates]);

  // Save favorites to localStorage
  const handleToggleFavorite = (code: string) => {
    setFavorites((prev) => {
      const updated = prev.includes(code)
        ? prev.filter((c) => c !== code)
        : [...prev, code];
      try {
        localStorage.setItem('currency_favs', JSON.stringify(updated));
      } catch (e) {
        console.warn('Failed to save favorites', e);
      }
      return updated;
    });
  };

  // Swap currencies
  const handleSwap = () => {
    const prevBase = baseCurrency;
    const prevTarget = targetCurrency;
    setBaseCurrency(prevTarget);
    setTargetCurrency(prevBase);
  };

  // Select pair from quick board
  const handleSelectPair = (base: string, target: string) => {
    setBaseCurrency(base);
    setTargetCurrency(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Compute active rate between baseCurrency and targetCurrency
  const activeRate = useMemo(() => {
    return calculatePairRate(baseCurrency, targetCurrency, rates, baseCurrency);
  }, [rates, baseCurrency, targetCurrency, calculatePairRate]);

  // Alert Handlers
  const handleAddAlert = (newAlertData: Omit<RateAlert, 'id' | 'createdAt'>) => {
    const newAlert: RateAlert = {
      ...newAlertData,
      id: `alert-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setAlerts((prev) => [newAlert, ...prev]);
  };

  const handleToggleAlertActive = (id: string) => {
    setAlerts((prev) =>
      prev.map((a) => (a.id === id ? { ...a, isActive: !a.isActive } : a))
    );
  };

  const handleDeleteAlert = (id: string) => {
    setAlerts((prev) => prev.filter((a) => a.id !== id));
  };

  const handleTriggerTestAlert = (alertId: string) => {
    const alert = alerts.find((a) => a.id === alertId);
    if (!alert) return;

    const currentRate = calculatePairRate(alert.base, alert.target, rates, baseCurrency);
    const testNotif: AlertNotification = {
      id: `test-notif-${Date.now()}`,
      alertId: alert.id,
      base: alert.base,
      target: alert.target,
      condition: alert.condition,
      targetRate: alert.targetRate,
      currentRate: currentRate || alert.targetRate,
      timestamp: new Date().toISOString(),
      read: false,
      note: alert.note ? `[Test] ${alert.note}` : '[Test Trigger Preview]',
    };

    setNotifications((prev) => [testNotif, ...prev]);
    setActiveToast(testNotif);
    playAlertChime();
    triggerSystemNotification(
      `Test Alert: ${alert.base} to ${alert.target}`,
      `Currently ${formatRate(currentRate || alert.targetRate)} (Target: ${formatRate(alert.targetRate)})`
    );
  };

  const handleMarkNotificationsAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const handleClearNotifications = () => {
    setNotifications([]);
  };

  const handleOpenAlertsForPair = (base: string, target: string) => {
    setModalDefaultBase(base);
    setModalDefaultTarget(target);
    setIsAlertsModalOpen(true);
  };

  const handleModalSelect = (code: string) => {
    if (pickerConfig.type === 'base') {
      if (code === targetCurrency) {
        handleSwap();
      } else {
        setBaseCurrency(code);
      }
    } else if (pickerConfig.type === 'target') {
      if (code === baseCurrency) {
        handleSwap();
      } else {
        setTargetCurrency(code);
      }
    } else if (pickerConfig.type === 'tableBase') {
      setBaseCurrency(code);
    }
  };

  const unreadAlertsCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      {/* Navigation Header */}
      <Header
        lastUpdated={lastUpdated}
        isRefreshing={isRefreshing}
        onRefresh={() => loadRates(baseCurrency)}
        isDarkMode={isDarkMode}
        onToggleTheme={() => setIsDarkMode(!isDarkMode)}
        isFallback={isFallback}
        unreadAlertsCount={unreadAlertsCount}
        onOpenAlerts={() => setIsAlertsModalOpen(true)}
        onOpenInstall={() => setIsInstallModalOpen(true)}
      />

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-8">
        {/* Hero Notice & View Pills */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 dark:text-white">
              Current Exchange Rates
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Check live interbank prices for USD to CAD, EUR, GBP, and world markets.
            </p>
          </div>

          {/* View Filter Switcher */}
          <div className="flex items-center gap-1 bg-slate-200/70 dark:bg-slate-800/90 p-1.5 rounded-2xl self-start sm:self-auto">
            <button
              onClick={() => setActiveTab('all')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'all'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <span>Overview</span>
            </button>
            <button
              onClick={() => setActiveTab('converter')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'converter'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <ArrowLeftRight className="w-3.5 h-3.5 text-emerald-500" />
              <span>Converter</span>
            </button>
            <button
              onClick={() => setActiveTab('market')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'market'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <TableProperties className="w-3.5 h-3.5 text-emerald-500" />
              <span>Market Table</span>
            </button>
          </div>
        </div>

        {/* Section 1: Main Converter & Trend Graph */}
        {(activeTab === 'all' || activeTab === 'converter') && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Main Converter Card */}
            <div className="lg:col-span-7">
              <CurrencyConverter
                baseCurrency={baseCurrency}
                targetCurrency={targetCurrency}
                onBaseChange={setBaseCurrency}
                onTargetChange={setTargetCurrency}
                onSwap={handleSwap}
                onOpenPicker={(type) => setPickerConfig({ isOpen: true, type })}
                rate={activeRate}
                lastUpdated={lastUpdated}
                onSetAlert={() => handleOpenAlertsForPair(baseCurrency, targetCurrency)}
              />
            </div>

            {/* Trend Preview for the Active Pair */}
            <div className="lg:col-span-5">
              <TrendPreview
                baseCurrency={baseCurrency}
                targetCurrency={targetCurrency}
                currentRate={activeRate}
              />
            </div>
          </div>
        )}

        {/* Section 2: Popular Currency Pairs (Featuring USD to CAD!) */}
        {(activeTab === 'all' || activeTab === 'converter') && (
          <FeaturedPairs
            rates={rates}
            baseRateCode={baseCurrency}
            onSelectPair={handleSelectPair}
            activeBase={baseCurrency}
            activeTarget={targetCurrency}
          />
        )}

        {/* Section 3: Comprehensive Market Rates Table */}
        {(activeTab === 'all' || activeTab === 'market') && (
          <RatesTable
            rates={rates}
            baseCurrency={baseCurrency}
            onSelectTarget={(code) => {
              setTargetCurrency(code);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
            onOpenBasePicker={() => setPickerConfig({ isOpen: true, type: 'tableBase' })}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800/80 py-8 px-4 text-center text-xs text-slate-500 dark:text-slate-400 bg-white/50 dark:bg-slate-900/50 mt-12">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <span className="font-extrabold text-slate-700 dark:text-slate-300">Currency Exchange</span>
            <span>•</span>
            <a
              href="https://exchange.subhan.tech"
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
            >
              exchange.subhan.tech
            </a>
            <span>•</span>
            <button
              type="button"
              onClick={() => setIsSitemapOpen(true)}
              className="text-slate-600 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 font-medium underline underline-offset-2"
            >
              Site Map
            </button>
            <span>•</span>
            <a
              href="/sitemap.xml"
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
            >
              sitemap.xml
            </a>
          </div>

          <p className="text-[11px] text-slate-400">
            Exchange prices update daily based on open global central bank rates.
          </p>
        </div>
      </footer>

      {/* Currency Selection Modal */}
      <CurrencyPickerModal
        isOpen={pickerConfig.isOpen}
        onClose={() => setPickerConfig({ ...pickerConfig, isOpen: false })}
        selectedCode={
          pickerConfig.type === 'base' || pickerConfig.type === 'tableBase'
            ? baseCurrency
            : targetCurrency
        }
        onSelect={handleModalSelect}
        title={
          pickerConfig.type === 'base'
            ? 'Convert From Currency'
            : pickerConfig.type === 'target'
            ? 'Convert To Currency'
            : 'Select Base Currency for Market Table'
        }
        favorites={favorites}
        onToggleFavorite={handleToggleFavorite}
      />

      {/* Alerts & Notifications Modal */}
      <AlertsModal
        isOpen={isAlertsModalOpen}
        onClose={() => setIsAlertsModalOpen(false)}
        alerts={alerts}
        notifications={notifications}
        onAddAlert={handleAddAlert}
        onToggleAlertActive={handleToggleAlertActive}
        onDeleteAlert={handleDeleteAlert}
        onTriggerTestAlert={handleTriggerTestAlert}
        onMarkNotificationsAsRead={handleMarkNotificationsAsRead}
        onClearNotifications={handleClearNotifications}
        onSelectPair={handleSelectPair}
        currentRates={rates}
        baseRateCode={baseCurrency}
        defaultBase={modalDefaultBase}
        defaultTarget={modalDefaultTarget}
      />

      {/* Toast Alert Notification Banner */}
      <AlertToast
        notification={activeToast}
        onDismiss={() => setActiveToast(null)}
        onViewPair={handleSelectPair}
      />

      {/* Install App / PWA Modal */}
      <InstallAppModal
        isOpen={isInstallModalOpen}
        onClose={() => setIsInstallModalOpen(false)}
        deferredPrompt={deferredPrompt}
        onInstallSuccess={() => setDeferredPrompt(null)}
      />

      {/* Site Map & Structure Modal */}
      <SitemapModal
        isOpen={isSitemapOpen}
        onClose={() => setIsSitemapOpen(false)}
        onNavigateSection={(section) => setActiveTab(section)}
        onOpenAlerts={() => setIsAlertsModalOpen(true)}
      />
    </div>
  );
}
export default App;
