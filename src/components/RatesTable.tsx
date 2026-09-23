import React, { useState, useMemo } from 'react';
import { Search, Star, ArrowUpDown, ArrowRight, X, Download, Check } from 'lucide-react';
import { CURRENCIES, CURRENCY_MAP } from '../data/currencies';
import { formatRate } from '../services/exchangeRateService';

interface RatesTableProps {
  rates: Record<string, number>;
  baseCurrency: string;
  onSelectTarget: (code: string) => void;
  favorites: string[];
  onToggleFavorite: (code: string) => void;
  onOpenBasePicker: () => void;
}

export const RatesTable: React.FC<RatesTableProps> = ({
  rates,
  baseCurrency,
  onSelectTarget,
  favorites,
  onToggleFavorite,
  onOpenBasePicker,
}) => {
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState<'All' | 'Favorites' | 'Major' | 'Americas' | 'Europe' | 'Asia'>('All');
  const [multiplierStr, setMultiplierStr] = useState<string>('1');
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');
  const [isExporting, setIsExporting] = useState<boolean>(false);

  const baseMeta = CURRENCY_MAP[baseCurrency] || { flag: '🌐', symbol: '$', name: baseCurrency, code: baseCurrency };

  const multiplier = parseFloat(multiplierStr) || 1;

  const baseRateAgainstLoaded = rates[baseCurrency] || 1.0;

  // Filtered and calculated currencies
  const tableData = useMemo(() => {
    const q = search.trim().toLowerCase();

    return CURRENCIES.map((c) => {
      // Calculate rate relative to current chosen base
      let rate = 1.0;
      if (c.code === baseCurrency) {
        rate = 1.0;
      } else {
        const targetRate = rates[c.code] || 0;
        rate = baseRateAgainstLoaded > 0 ? targetRate / baseRateAgainstLoaded : 0;
      }

      return {
        ...c,
        rate,
        totalValue: rate * multiplier,
        isFav: favorites.includes(c.code),
      };
    })
      .filter((c) => {
        // Tab filtering
        if (activeTab === 'Favorites' && !c.isFav) return false;
        if (activeTab === 'Major' && !c.isMajor) return false;
        if (activeTab === 'Americas' && c.region !== 'Americas') return false;
        if (activeTab === 'Europe' && c.region !== 'Europe') return false;
        if (activeTab === 'Asia' && c.region !== 'Asia') return false;

        // Search filtering
        if (!q) return true;
        return (
          c.code.toLowerCase().includes(q) ||
          c.name.toLowerCase().includes(q) ||
          c.country.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        // Pinned favorites first if on All or Major
        if (activeTab === 'All' || activeTab === 'Major') {
          if (a.isFav && !b.isFav) return -1;
          if (!a.isFav && b.isFav) return 1;
        }

        // Secondary sort by rate
        return sortOrder === 'desc' ? b.rate - a.rate : a.rate - b.rate;
      });
  }, [rates, baseCurrency, baseRateAgainstLoaded, multiplier, activeTab, search, favorites, sortOrder]);

  // Download CSV export handler
  const handleDownloadCSV = () => {
    try {
      setIsExporting(true);

      const headers = [
        'Currency Code',
        'Currency Name',
        'Country',
        'Region',
        `Exchange Rate (1 ${baseCurrency} =)`,
        `Inverse Rate (1 Unit in ${baseCurrency})`,
      ];

      if (multiplier !== 1) {
        headers.push(`Total Value (${multiplier} ${baseCurrency})`);
      }

      // Export currently displayed dataset (or all if filter empty)
      const dataToExport = tableData.length > 0 ? tableData : CURRENCIES.map((c) => {
        const targetRate = rates[c.code] || 0;
        const rate = c.code === baseCurrency ? 1.0 : (baseRateAgainstLoaded > 0 ? targetRate / baseRateAgainstLoaded : 0);
        return {
          ...c,
          rate,
          totalValue: rate * multiplier,
          isFav: favorites.includes(c.code),
        };
      });

      const csvRows: string[] = [
        headers.map((h) => `"${h.replace(/"/g, '""')}"`).join(','),
      ];

      dataToExport.forEach((item) => {
        const inverseRate = item.rate > 0 ? 1 / item.rate : 0;
        const row = [
          `"${item.code}"`,
          `"${item.name.replace(/"/g, '""')}"`,
          `"${item.country.replace(/"/g, '""')}"`,
          `"${item.region}"`,
          `"${formatRate(item.rate)}"`,
          `"${formatRate(inverseRate)}"`,
        ];

        if (multiplier !== 1) {
          row.push(`"${formatRate(item.totalValue, true)}"`);
        }

        csvRows.push(row.join(','));
      });

      const csvContent = csvRows.join('\r\n');
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      const dateStr = new Date().toISOString().slice(0, 10);
      link.setAttribute('href', url);
      link.setAttribute('download', `exchange-rates-${baseCurrency}-${dateStr}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      setTimeout(() => {
        setIsExporting(false);
      }, 1500);
    } catch (e) {
      console.error('Failed to export CSV', e);
      setIsExporting(false);
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 shadow-xl shadow-slate-200/50 dark:shadow-slate-950/50 border border-slate-200/80 dark:border-slate-800 space-y-5">
      {/* Header and Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Exchange Rates Market Table
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Compare live prices of 50+ currencies against 1 {baseCurrency} or custom amount
          </p>
        </div>

        {/* Base Currency & Amount multiplier inputs & CSV Export */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Base Currency Selector */}
          <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 p-1.5 rounded-2xl border border-slate-200/60 dark:border-slate-700">
            <span className="text-xs text-slate-500 dark:text-slate-400 pl-2 font-semibold">Base:</span>
            <button
              type="button"
              onClick={onOpenBasePicker}
              className="flex items-center gap-1.5 px-3 py-1 bg-white dark:bg-slate-700 hover:bg-slate-50 text-slate-900 dark:text-white rounded-xl text-xs font-bold shadow-sm transition-all"
            >
              <span className="text-base select-none">{baseMeta.flag}</span>
              <span>{baseMeta.code}</span>
              <span className="text-[10px] text-slate-400">▼</span>
            </button>
          </div>

          {/* Amount Multiplier */}
          <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-2xl border border-slate-200/60 dark:border-slate-700">
            <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold">{baseMeta.symbol}</span>
            <input
              type="number"
              min="1"
              value={multiplierStr}
              onChange={(e) => setMultiplierStr(e.target.value)}
              placeholder="1"
              className="w-16 bg-transparent text-xs font-bold text-slate-900 dark:text-white focus:outline-none"
            />
          </div>

          {/* Download CSV Button */}
          <button
            type="button"
            onClick={handleDownloadCSV}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-2xl text-xs font-bold border transition-all active:scale-95 ${
              isExporting
                ? 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800'
                : 'bg-emerald-600 hover:bg-emerald-700 text-white border-transparent shadow-sm shadow-emerald-600/20'
            }`}
            title={`Download CSV export of exchange rates for ${baseCurrency}`}
          >
            {isExporting ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>Exported!</span>
              </>
            ) : (
              <>
                <Download className="w-3.5 h-3.5" />
                <span>Download CSV</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Search & Tabs */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        {/* Search Bar */}
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search code, country..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-8 py-2 bg-slate-100 dark:bg-slate-800/80 border-none rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Tab Filters */}
        <div className="flex gap-1 overflow-x-auto w-full sm:w-auto pb-1 no-scrollbar text-xs">
          {(['All', 'Favorites', 'Major', 'Americas', 'Europe', 'Asia'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-3 py-1.5 rounded-xl font-bold whitespace-nowrap transition-all ${
                activeTab === tab
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {tab === 'Favorites' ? `★ Favs (${favorites.length})` : tab}
            </button>
          ))}
        </div>
      </div>

      {/* Table Container */}
      <div className="border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto max-h-[500px]">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50/90 dark:bg-slate-800/90 sticky top-0 z-10 backdrop-blur-sm text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-3 px-4 w-12 text-center">Fav</th>
                <th className="py-3 px-4">Currency</th>
                <th className="py-3 px-4 text-right">
                  <button
                    type="button"
                    onClick={() => setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc')}
                    className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white"
                  >
                    <span>Unit Rate</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                {multiplier !== 1 && (
                  <th className="py-3 px-4 text-right">
                    {multiplier} {baseCurrency} Value
                  </th>
                )}
                <th className="py-3 px-4 text-right w-28">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
              {tableData.length === 0 ? (
                <tr>
                  <td colSpan={multiplier !== 1 ? 5 : 4} className="py-12 text-center text-slate-400 dark:text-slate-500 text-xs">
                    No currencies match your filter criteria.
                  </td>
                </tr>
              ) : (
                tableData.map((curr) => {
                  const isBase = curr.code === baseCurrency;

                  return (
                    <tr
                      key={curr.code}
                      onClick={() => onSelectTarget(curr.code)}
                      className={`hover:bg-slate-50/80 dark:hover:bg-slate-800/50 cursor-pointer transition-colors ${
                        isBase ? 'bg-emerald-50/30 dark:bg-emerald-950/20' : ''
                      }`}
                    >
                      {/* Favorite Star */}
                      <td className="py-3 px-4 text-center">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleFavorite(curr.code);
                          }}
                          className={`p-1 rounded-lg transition-colors ${
                            curr.isFav
                              ? 'text-amber-400 hover:text-amber-500'
                              : 'text-slate-300 dark:text-slate-600 hover:text-slate-400'
                          }`}
                          title={curr.isFav ? 'Remove favorite' : 'Add to favorites'}
                        >
                          <Star className={`w-4 h-4 ${curr.isFav ? 'fill-amber-400' : ''}`} />
                        </button>
                      </td>

                      {/* Currency Info */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <span className="text-2xl select-none" role="img">{curr.flag}</span>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-extrabold text-slate-900 dark:text-white">
                                {curr.code}
                              </span>
                              <span className="text-xs font-mono text-slate-400">
                                {curr.symbol}
                              </span>
                              {isBase && (
                                <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-900/60 px-1.5 py-0.5 rounded">
                                  Base
                                </span>
                              )}
                            </div>
                            <div className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-[180px] sm:max-w-none">
                              {curr.name} • {curr.country}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Unit Rate */}
                      <td className="py-3 px-4 text-right">
                        <span className="font-mono font-bold text-slate-900 dark:text-white">
                          {formatRate(curr.rate)}
                        </span>
                        <span className="text-xs text-slate-400 block font-mono">
                          1 {baseCurrency}
                        </span>
                      </td>

                      {/* Calculated Total for Multiplier */}
                      {multiplier !== 1 && (
                        <td className="py-3 px-4 text-right">
                          <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                            {formatRate(curr.totalValue, true)}
                          </span>
                          <span className="text-xs text-slate-400 block">
                            {curr.code}
                          </span>
                        </td>
                      )}

                      {/* Convert Action */}
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectTarget(curr.code);
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950 hover:bg-emerald-100 dark:hover:bg-emerald-900 transition-colors"
                        >
                          <span>Convert</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
