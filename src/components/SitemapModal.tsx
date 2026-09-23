import React from 'react';
import { X, ExternalLink, Globe, ArrowLeftRight, TableProperties, Bell, FileText } from 'lucide-react';

interface SitemapModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigateSection: (section: 'all' | 'converter' | 'market') => void;
  onOpenAlerts: () => void;
}

export const SitemapModal: React.FC<SitemapModalProps> = ({
  isOpen,
  onClose,
  onNavigateSection,
  onOpenAlerts,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col max-h-[90vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center flex-shrink-0">
              <Globe className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white leading-tight">
                Site Map & Structure
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                https://exchange.subhan.tech
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            aria-label="Close sitemap modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
          {/* Main Domain Notice */}
          <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 rounded-2xl border border-emerald-200/80 dark:border-emerald-800/80 flex items-center justify-between gap-3">
            <div>
              <div className="text-[11px] font-bold text-emerald-800 dark:text-emerald-300 uppercase tracking-wider">
                Official Web Address
              </div>
              <a
                href="https://exchange.subhan.tech"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-black text-emerald-900 dark:text-emerald-100 hover:underline flex items-center gap-1.5 mt-0.5"
              >
                <span>exchange.subhan.tech</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
            <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-600 text-white shadow-sm shadow-emerald-600/30">
              Live Production
            </span>
          </div>

          {/* Site Sections */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Application Pages & Routes
            </h4>

            <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden bg-slate-50/50 dark:bg-slate-800/30">
              {/* Homepage / Overview */}
              <button
                type="button"
                onClick={() => {
                  onNavigateSection('all');
                  onClose();
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="w-full text-left p-3.5 flex items-center justify-between hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <Globe className="w-4 h-4 text-emerald-500" />
                  <div>
                    <div className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      Home & Market Overview
                    </div>
                    <div className="text-[11px] font-mono text-slate-400">
                      https://exchange.subhan.tech/
                    </div>
                  </div>
                </div>
                <span className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold">Jump →</span>
              </button>

              {/* Currency Converter */}
              <button
                type="button"
                onClick={() => {
                  onNavigateSection('converter');
                  onClose();
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="w-full text-left p-3.5 flex items-center justify-between hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <ArrowLeftRight className="w-4 h-4 text-blue-500" />
                  <div>
                    <div className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      Currency Converter & Fee Calculator
                    </div>
                    <div className="text-[11px] font-mono text-slate-400">
                      https://exchange.subhan.tech/#converter
                    </div>
                  </div>
                </div>
                <span className="text-xs text-blue-600 dark:text-blue-400 font-semibold">Jump →</span>
              </button>

              {/* Market Rates Table */}
              <button
                type="button"
                onClick={() => {
                  onNavigateSection('market');
                  onClose();
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="w-full text-left p-3.5 flex items-center justify-between hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <TableProperties className="w-4 h-4 text-indigo-500" />
                  <div>
                    <div className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      Exchange Rates Table & 160+ Currencies
                    </div>
                    <div className="text-[11px] font-mono text-slate-400">
                      https://exchange.subhan.tech/#market
                    </div>
                  </div>
                </div>
                <span className="text-xs text-indigo-600 dark:text-indigo-400 font-semibold">Jump →</span>
              </button>

              {/* Price Alerts */}
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenAlerts();
                }}
                className="w-full text-left p-3.5 flex items-center justify-between hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <Bell className="w-4 h-4 text-rose-500" />
                  <div>
                    <div className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      Rate Alerts & Custom Notifications
                    </div>
                    <div className="text-[11px] font-mono text-slate-400">
                      https://exchange.subhan.tech/#alerts
                    </div>
                  </div>
                </div>
                <span className="text-xs text-rose-600 dark:text-rose-400 font-semibold">Open →</span>
              </button>
            </div>
          </div>

          {/* Machine-Readable Endpoints */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Search Engine & Machine Resources
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <a
                href="/sitemap.xml"
                target="_blank"
                rel="noopener noreferrer"
                className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700/80 hover:border-emerald-500 transition-colors flex items-center justify-between"
              >
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-emerald-500" />
                  <div>
                    <div className="text-xs font-bold text-slate-800 dark:text-slate-200">sitemap.xml</div>
                    <div className="text-[10px] text-slate-400">XML Search Engine Index</div>
                  </div>
                </div>
                <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
              </a>

              <a
                href="/robots.txt"
                target="_blank"
                rel="noopener noreferrer"
                className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700/80 hover:border-emerald-500 transition-colors flex items-center justify-between"
              >
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-blue-500" />
                  <div>
                    <div className="text-xs font-bold text-slate-800 dark:text-slate-200">robots.txt</div>
                    <div className="text-[10px] text-slate-400">Crawler Instructions</div>
                  </div>
                </div>
                <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
              </a>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-100 dark:border-slate-800 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
