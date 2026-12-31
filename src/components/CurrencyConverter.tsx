import React, { useState } from 'react';
import { ArrowDownUp, Copy, Check, ChevronDown, RefreshCw } from 'lucide-react';
import { CURRENCY_MAP } from '../data/currencies';
import { formatRate } from '../services/exchangeRateService';

interface CurrencyConverterProps {
  amountStr: string;
  onAmountChange: (amount: string) => void;
  baseCurrency: string;
  targetCurrency: string;
  onSwap: () => void;
  onOpenPicker: (type: 'base' | 'target') => void;
  rate: number | null;
  isRefreshing: boolean;
  onRefresh: () => void;
  lastUpdated: string;
  isFallback: boolean;
}

export const CurrencyConverter: React.FC<CurrencyConverterProps> = ({
  amountStr, onAmountChange, baseCurrency, targetCurrency, onSwap, onOpenPicker, rate, isRefreshing, onRefresh, lastUpdated, isFallback,
}) => {

  const [copied, setCopied] = useState(false);

  const baseMeta = CURRENCY_MAP[baseCurrency];
  const targetMeta = CURRENCY_MAP[targetCurrency];
  const amount = parseFloat(amountStr) || 0;
  const convertedAmount = rate === null ? null : amount * rate;

  const handleCopy = async () => {
    if (convertedAmount === null) return;
    try {
      await navigator.clipboard.writeText(`${formatRate(convertedAmount, true)} ${targetCurrency}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const currencyButton = (type: 'base' | 'target') => {
    const meta = type === 'base' ? baseMeta : targetMeta;
    return (
      <button type="button" onClick={() => onOpenPicker(type)} className="currency-select"
        aria-label={`Select ${type === 'base' ? 'source' : 'target'} currency`}>
        <img src={`/flags/${meta.code.toLowerCase()}.svg`} alt="" width="36" height="27" className="picker-flag shrink-0" />
        <span className="font-semibold">{meta.code}</span>
        <ChevronDown className="w-4 h-4 text-slate-400" />
      </button>
    );
  };

  return (
    <section className="premium-panel flex flex-col h-full">
      <h1 className="text-2xl sm:text-[28px] font-semibold tracking-tight mb-7">Currency converter</h1>
      <div className="currency-stack flex-1">
        <div className="amount-field flex-1">
          <div className="min-w-0 flex-1">
            <label htmlFor="conversion-amount" className="field-label">You convert</label>
            <input id="conversion-amount" type="number" min="0" step="any" value={amountStr}
              onChange={(e) => onAmountChange(e.target.value)} placeholder="0.00" className="amount-input" />
          </div>
          {currencyButton('base')}
        </div>
        <button type="button" onClick={onSwap} className="swap-button" aria-label="Swap currencies" title="Swap currencies">
          <ArrowDownUp className="w-5 h-5" />
        </button>
        <div className="amount-field result-field flex-1">
          <div className="min-w-0 flex-1">
            <div className="field-label">You receive</div>
            <div className="result-value" aria-live="polite">
              {convertedAmount === null ? '—' : formatRate(convertedAmount, true)}
            </div>
          </div>
          {currencyButton('target')}
        </div>
      </div>

      <div className="conversion-summary">
        <div className="min-w-0">
          <p className="font-semibold text-sm tabular-nums">
            {rate !== null ? `1 ${baseCurrency} = ${formatRate(rate)} ${targetCurrency}` : isRefreshing ? 'Loading exchange rate…' : 'Exchange rate unavailable'}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1" title={lastUpdated}>
            {isFallback ? 'Estimated offline rate' : lastUpdated ? `Updated ${lastUpdated.split(' ').slice(0, 4).join(' ')}` : ''}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" className="quiet-button" onClick={onRefresh} disabled={isRefreshing}
            aria-label="Refresh rates" title="Refresh rates">
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
          </button>
          <button type="button" className="quiet-button" onClick={handleCopy} disabled={convertedAmount === null} title="Copy result" aria-label={copied ? 'Copied result' : 'Copy result'}>
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </section>
  );
};
