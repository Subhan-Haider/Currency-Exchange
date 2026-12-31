import React, { useState } from 'react';
import { Search, X, Check, Star } from 'lucide-react';
import { CURRENCIES } from '../data/currencies';

interface CurrencyPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedCode: string;
  onSelect: (code: string) => void;
  title?: string;
  excludedCodes?: string[];
  favorites?: string[];
  onToggleFavorite?: (code: string) => void;
}

export const CurrencyPickerModal: React.FC<CurrencyPickerModalProps> = ({
  isOpen, onClose, selectedCode, onSelect, title = 'Select currency', excludedCodes = [], favorites = [], onToggleFavorite,
}) => {
  const [search, setSearch] = useState('');
  const query = search.trim().toLowerCase();
  const filteredCurrencies = CURRENCIES.filter((currency) =>
    !excludedCodes.includes(currency.code) &&
    [currency.code, currency.name, currency.country].some((value) => value.toLowerCase().includes(query))
  ).sort((a, b) => Number(favorites.includes(b.code)) - Number(favorites.includes(a.code)));

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-labelledby="picker-title"
        onClick={(event) => event.stopPropagation()}
        onKeyDown={(event) => { if (event.key === 'Escape') onClose(); }}
        className="picker-panel w-full max-w-md flex flex-col max-h-[80vh] overflow-hidden">
        <div className="flex items-center justify-between p-5">
          <h2 id="picker-title" className="text-lg font-semibold tracking-tight">{title}</h2>
          <button type="button" onClick={onClose} className="quiet-button" aria-label="Close currency picker">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="relative mx-5 mb-3">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input type="search" value={search} onChange={(event) => setSearch(event.target.value)}
            placeholder="Search currencies" aria-label="Search currencies" autoFocus
            className="picker-search w-full pl-10 pr-4 py-3 rounded-xl text-sm outline-none" />
        </div>
        <div className="overflow-y-auto px-3 pb-3">
          {filteredCurrencies.length === 0 ? (
            <p className="p-6 text-center text-sm text-slate-500">No currencies found</p>
          ) : filteredCurrencies.map((currency) => (
            <div key={currency.code} className={`picker-row flex items-center rounded-xl ${currency.code === selectedCode ? 'selected' : ''}`}>
              <button type="button" className="flex flex-1 items-center text-left gap-3 p-3 min-w-0"
                onClick={() => { onSelect(currency.code); onClose(); }}>
                <img src={`/flags/${currency.code.toLowerCase()}.svg`} alt="" width="36" height="27" className="picker-flag shrink-0" />
                <span className="flex-1 min-w-0">
                  <span className="block text-sm font-semibold">{currency.code}</span>
                  <span className="block truncate text-xs text-slate-500 dark:text-slate-400">{currency.name}</span>
                </span>
                {currency.code === selectedCode && <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />}
              </button>
              {onToggleFavorite && (
                <button type="button" className="comparison-remove" aria-label={`${favorites.includes(currency.code) ? 'Remove' : 'Add'} ${currency.code} ${favorites.includes(currency.code) ? 'from' : 'to'} favorites`}
                  onClick={() => onToggleFavorite(currency.code)}>
                  <Star className={`w-4 h-4 ${favorites.includes(currency.code) ? 'text-amber-500 fill-amber-400' : ''}`} />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
