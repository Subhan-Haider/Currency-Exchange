import React from 'react';
import { Moon, Sun, SlidersHorizontal } from 'lucide-react';
import { SITE_PAGES } from '../sitePages';

interface HeaderProps {
  isDarkMode: boolean;
  onToggleTheme: () => void;
  inTools: boolean;
}

export const Header: React.FC<HeaderProps> = ({ isDarkMode, onToggleTheme, inTools }) => (
  <header className="site-header">
    <div className="max-w-5xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-2">
      <a href={SITE_PAGES.home.path} className="flex items-center gap-2.5 min-w-0" aria-label="Currency Exchange home">
        <img src="/favicon.svg" alt="" width="36" height="36" className="shrink-0" />
        <span className="text-sm font-semibold tracking-tight truncate">Currency Exchange</span>
      </a>
      <div className="flex items-center gap-2 shrink-0">
        <a href={SITE_PAGES.fee.path} aria-current={inTools ? 'page' : undefined} className={`quiet-button ${inTools ? 'active-tool-link' : ''}`}><SlidersHorizontal className="w-4 h-4" /> Tools</a>
        <button type="button" onClick={onToggleTheme} className="quiet-button" aria-label="Toggle theme" title={isDarkMode ? 'Switch to light theme' : 'Switch to dark theme'}>
          {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
      </div>
    </div>
  </header>
);
