import { useEffect, useState } from 'react';
import { ArrowUpRight, Plus, X } from 'lucide-react';
import { CURRENCIES, CURRENCY_MAP } from '../data/currencies';
import { formatRate } from '../services/exchangeRateService';
import { CurrencyPickerModal } from './CurrencyPickerModal';

interface CurrencyComparisonProps {
  baseCurrency: string;
  amount: number;
  rates: Record<string, number>;
  onSelectTarget: (code: string) => void;
}

const DEFAULT_CURRENCIES = ['USD', 'CAD', 'EUR', 'GBP', 'JPY'];
const STORAGE_KEY = 'currency_comparison_codes';

function loadComparisonCodes(): string[] {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (Array.isArray(saved)) {
      return [...new Set(saved.filter((code): code is string => typeof code === 'string' && !!CURRENCY_MAP[code]))];
    }
  } catch {
    // Use the defaults if storage is unavailable.
  }
  return DEFAULT_CURRENCIES;
}

export function CurrencyComparison({ baseCurrency, amount, rates, onSelectTarget }: CurrencyComparisonProps) {
  const [codes, setCodes] = useState(loadComparisonCodes);
  const [isPickerOpen, setIsPickerOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(codes));
    } catch {
      // Comparison remains available for the current session.
    }
  }, [codes]);

  const visibleCodes = codes.filter((code) => code !== baseCurrency);
  const excludedCodes = [...codes, baseCurrency];
  const canAdd = CURRENCIES.some((currency) => !excludedCodes.includes(currency.code));
  const baseRate = rates[baseCurrency];

  return (
    <section className="premium-panel">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <h2 className="panel-title">Compare currencies</h2>
          <p className="panel-subtitle">{formatRate(amount, true)} {baseCurrency} in multiple currencies</p>
        </div>
        <button type="button" onClick={() => setIsPickerOpen(true)} disabled={!canAdd} className="quiet-button">
          <Plus className="w-4 h-4" /> Add currency
        </button>
      </div>

      {visibleCodes.length === 0 ? (
        <p className="py-5 text-sm text-slate-500 dark:text-slate-400 text-center">Add a currency to start comparing.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {visibleCodes.map((code) => {
            const currency = CURRENCY_MAP[code];
            const targetRate = rates[code];
            const rate = baseRate && targetRate ? targetRate / baseRate : null;
            return (
              <div key={code} className="comparison-row">
                <button type="button" onClick={() => onSelectTarget(code)} className="comparison-value"
                  title={`Open ${baseCurrency} to ${code} in converter`}>
                  <img src={`/flags/${code.toLowerCase()}.svg`} alt="" width="36" height="27" className="picker-flag shrink-0" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold">{currency.code}</span>
                    <span className="block truncate text-xs text-slate-500 dark:text-slate-400">{currency.name}</span>
                  </span>
                  <span className="min-w-0 text-right">
                    <span className="block font-semibold tabular-nums break-words">{rate === null ? '—' : formatRate(amount * rate, true)}</span>
                    <span className="block text-[11px] text-slate-500 dark:text-slate-400">{rate === null ? 'Unavailable' : `1 ${baseCurrency} = ${formatRate(rate)}`}</span>
                  </span>
                  <ArrowUpRight className="comparison-arrow w-3.5 h-3.5 shrink-0 text-slate-400" />
                </button>
                <button type="button" className="comparison-remove" aria-label={`Remove ${code} from comparison`}
                  onClick={() => setCodes((previous) => previous.filter((item) => item !== code))}>
                  <X className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {isPickerOpen && (
        <CurrencyPickerModal
          isOpen
          onClose={() => setIsPickerOpen(false)}
          selectedCode=""
          excludedCodes={excludedCodes}
          title="Add currency"
          onSelect={(code) => setCodes((previous) => previous.includes(code) ? previous : [...previous, code])}
        />
      )}
    </section>
  );
}
