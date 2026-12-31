import { useEffect, useState } from 'react';
import { CURRENCIES } from '../data/currencies';
import { ConversionRecord } from '../types';

const FAVORITES_KEY = 'currency_favs';
const HISTORY_KEY = 'currency_conversion_history';

export function useCurrencyPreferences() {
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(FAVORITES_KEY) || 'null');
      if (Array.isArray(saved)) return [...new Set(saved.filter((code): code is string => CURRENCIES.some((currency) => currency.code === code)))];
    } catch {
      // Use default favorites if storage is unavailable.
    }
    return ['USD', 'CAD', 'EUR', 'GBP', 'JPY'];
  });
  const [history, setHistory] = useState<ConversionRecord[]>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');
      return Array.isArray(saved) ? saved.slice(0, 50) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try { localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites)); } catch { /* Session only */ }
  }, [favorites]);
  useEffect(() => {
    try { localStorage.setItem(HISTORY_KEY, JSON.stringify(history)); } catch { /* Session only */ }
  }, [history]);

  const toggleFavorite = (code: string) => {
    setFavorites((previous) => previous.includes(code)
      ? previous.filter((item) => item !== code) : [...previous, code]);
  };

  return { favorites, toggleFavorite, history, setHistory };
}
