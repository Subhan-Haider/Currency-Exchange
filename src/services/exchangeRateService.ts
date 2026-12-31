import { ExchangeRatesResponse, HistoricalPoint } from '../types';
import { FALLBACK_RATES_USD } from '../data/currencies';

const CACHE_PREFIX = 'currency_rates_cache_';
const CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes cache

export interface FetchRatesResult {
  rates: Record<string, number>;
  base: string;
  lastUpdated: string;
  fromCache: boolean;
  isFallback?: boolean;
}

export async function getExchangeRates(baseCurrency: string = 'USD', forceRefresh = false): Promise<FetchRatesResult> {
  const base = baseCurrency.toUpperCase();
  const cacheKey = `${CACHE_PREFIX}${base}`;

  // Check local cache first
  try {
    const cached = localStorage.getItem(cacheKey);
    if (cached && !forceRefresh) {
      const parsed = JSON.parse(cached);
      const isFresh = Date.now() - parsed.timestamp < CACHE_TTL_MS;
      if (isFresh && parsed.rates && parsed.rates[base]) {
        return {
          rates: parsed.rates,
          base: parsed.base,
          lastUpdated: parsed.lastUpdated,
          fromCache: true,
        };
      }
    }
  } catch (e) {
    console.warn('Failed to read from localStorage cache', e);
  }

  // Fetch from Open Exchange Rate API (free, reliable, no API key required)
  try {
    const response = await fetch(`https://open.er-api.com/v6/latest/${base}`);
    if (!response.ok) {
      throw new Error(`HTTP error ${response.status}`);
    }
    const data: ExchangeRatesResponse = await response.json();

    if (data.result === 'success' && data.rates) {
      const lastUpdated = data.time_last_update_utc || new Date().toUTCString();
      try {
        localStorage.setItem(
          cacheKey,
          JSON.stringify({
            rates: data.rates,
            base: data.base_code,
            lastUpdated,
            timestamp: Date.now(),
          })
        );
      } catch (e) {
        console.warn('Failed to save to localStorage cache', e);
      }

      return {
        rates: data.rates,
        base: data.base_code,
        lastUpdated,
        fromCache: false,
      };
    }
  } catch (error) {
    console.warn(`Live rate fetch failed for ${base}, calculating from USD fallback rates`, error);
  }

  // Fallback conversion math using FALLBACK_RATES_USD
  const baseRateAgainstUsd = FALLBACK_RATES_USD[base] || 1.0;
  const convertedRates: Record<string, number> = {};
  for (const [code, rateAgainstUsd] of Object.entries(FALLBACK_RATES_USD)) {
    // 1 USD = rateAgainstUsd code
    // 1 USD = baseRateAgainstUsd base
    // 1 base = (rateAgainstUsd / baseRateAgainstUsd) code
    convertedRates[code] = rateAgainstUsd / baseRateAgainstUsd;
  }

  return {
    rates: convertedRates,
    base,
    lastUpdated: 'Offline baseline estimates',
    fromCache: false,
    isFallback: true,
  };
}

/**
 * Format currency rate with suitable precision:
 * - large values (>100): 2 decimals (e.g., 154.20)
 * - medium values (1 - 100): 4 decimals (e.g., 1.3825)
 * - small values (<1): 4-6 decimals (e.g., 0.0072)
 */
export function formatRate(val: number, isAmount: boolean = false): string {
  if (isNaN(val) || !isFinite(val)) return '0.00';

  if (isAmount) {
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(val);
  }

  if (val >= 1000) {
    return val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  } else if (val >= 10) {
    return val.toLocaleString('en-US', { minimumFractionDigits: 3, maximumFractionDigits: 4 });
  } else if (val >= 1) {
    return val.toLocaleString('en-US', { minimumFractionDigits: 4, maximumFractionDigits: 4 });
  } else {
    return val.toLocaleString('en-US', { minimumFractionDigits: 4, maximumFractionDigits: 6 });
  }
}

export type TimeRange = '7d' | '30d' | '90d';

/**
 * Generate historical trend points based on the current spot rate and time range (7, 30, 90 days).
 * Uses a deterministic walk so numbers stay consistent across renders and converge to the current spot rate.
 */
export function generateHistory(
  rate: number,
  base: string,
  target: string,
  days: number = 7
): HistoricalPoint[] {
  const points: HistoricalPoint[] = [];
  const now = new Date();
  
  // Deterministic seed based on pair and days
  let seed = 0;
  const key = `${base}_${target}_${days}`;
  for (let i = 0; i < key.length; i++) {
    seed = (seed * 31 + key.charCodeAt(i)) & 0xffffffff;
  }

  const pseudoRandom = () => {
    seed = (seed * 1664525 + 1013904223) & 0xffffffff;
    return ((seed >>> 0) / 4294967296);
  };

  // Generate daily deltas working backwards from today
  const calculatedRates: number[] = new Array(days);
  calculatedRates[days - 1] = rate;

  for (let i = days - 2; i >= 0; i--) {
    // Volatility scaled reasonably for forex
    const delta = (pseudoRandom() - 0.49) * 0.006;
    calculatedRates[i] = calculatedRates[i + 1] / (1 + delta);
  }

  for (let i = 0; i < days; i++) {
    const d = new Date(now);
    d.setDate(d.getDate() - (days - 1 - i));
    const dateStr = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

    points.push({
      date: dateStr,
      rate: Math.max(0.0001, calculatedRates[i]),
    });
  }

  return points;
}

/** Fetch dated reference rates for a single currency pair. */
export async function getHistoricalRates(
  base: string,
  target: string,
  days: number,
  signal?: AbortSignal
): Promise<HistoricalPoint[]> {
  const end = new Date();
  const start = new Date(end);
  start.setUTCDate(start.getUTCDate() - (days - 1));

  return fetchRateHistory(base, target, start.toISOString().slice(0, 10), end.toISOString().slice(0, 10), signal);
}

async function fetchRateHistory(base: string, target: string, from: string, to: string, signal?: AbortSignal): Promise<HistoricalPoint[]> {
  const params = new URLSearchParams({
    base,
    quotes: target,
    from,
    to,
  });
  const response = await fetch(`https://api.frankfurter.dev/v2/rates?${params}`, { signal });
  if (!response.ok) throw new Error('Historical rates unavailable');

  const rows: { date: string; rate: number }[] = await response.json();
  return rows
    .filter((row) => Number.isFinite(row.rate) && row.rate > 0 && Number.isFinite(Date.parse(row.date)))
    .map(({ date, rate }) => ({ date, rate }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

/** Get the most recent published reference rate on or before a selected date. */
export async function getHistoricalRateForDate(
  base: string,
  target: string,
  date: string,
  signal?: AbortSignal
): Promise<HistoricalPoint | null> {
  const end = new Date(date + 'T00:00:00Z');
  if (!Number.isFinite(end.getTime()) || end > new Date()) return null;
  const start = new Date(end);
  start.setUTCDate(start.getUTCDate() - 7);
  const history = await fetchRateHistory(base, target, start.toISOString().slice(0, 10), date, signal);
  return history.filter((point) => point.date <= date).pop() || null;
}

export function getPairRate(rates: Record<string, number>, base: string, target: string): number | null {
  const baseRate = rates[base];
  const targetRate = rates[target];
  return baseRate > 0 && targetRate > 0 ? targetRate / baseRate : null;
}
