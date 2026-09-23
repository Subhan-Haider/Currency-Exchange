# Currency Exchange Rates

A real-time foreign exchange converter, market rates monitor, and historical trend tracker for USD to CAD and 160+ world currencies. Built with React, TypeScript, Tailwind CSS, and full Progressive Web App (PWA) support with native Android package configuration.

- **Website URL**: [https://exchange.subhan.tech](https://exchange.subhan.tech)
- **Sitemap**: [https://exchange.subhan.tech/sitemap.xml](https://exchange.subhan.tech/sitemap.xml)
- **Android Package ID**: `tech.subhan.currencyexchange`

---

## 🚀 Features

- **Interactive Currency Converter**:
  - Instant conversion between 160+ global fiat currencies.
  - One-tap quick denomination chips ($10, $50, $100, $500, $1,000, $5,000).
  - Quick currency swap, live inverse rate calculation, and customizable transfer fee simulator.
- **Featured Forex Pairs**:
  - Key currency corridors (USD/CAD, EUR/USD, GBP/USD, USD/JPY, AUD/USD, USD/CHF) with visual spread bars and real-time percentage badges.
- **Historical Trends & Rate Charts**:
  - Multi-timeframe performance view (1D, 5D, 1M, 1Y, 5Y).
  - High, Low, Average, and Period Change analytics with interactive sparkline curves.
- **Exchange Rates Market Table**:
  - Searchable by currency code, country, or currency name.
  - Regional filters (*All*, *Favorites*, *Major*, *Americas*, *Europe*, *Asia*).
  - Custom amount multiplier to calculate multi-currency costs at once.
- **CSV Data Export**:
  - One-click RFC 4180-compliant export to download the complete exchange rates table (unit rate, inverse rate, and total value).
- **Target Rate Alerts & Audio Notifications**:
  - Set custom target exchange rate thresholds with direction triggers (*rises above* or *drops below*).
  - In-browser audio chime and interactive toast banners when market conditions are met.
- **Installable PWA & Offline Support**:
  - Fully offline-capable with background Service Worker (`sw.js`) and cached baseline rates.
  - Installable directly to Android, iOS, Mac, and Windows with a standalone app experience.
- **Dark Mode & Responsive UI**:
  - System-aware light and dark mode with manual toggle and mobile-first responsive layout.

---

## 📱 Android Application Configuration

The project is configured for direct installation as a Progressive Web App (PWA) and for packaging into a native Android APK or Google Play Store App Bundle (AAB):

| Property | Value |
| :--- | :--- |
| **Android Package Name (Application ID)** | `tech.subhan.currencyexchange` |
| **Web App ID** | `tech.subhan.currencyexchange` |
| **App Name** | `Currency Exchange Rates` |
| **Short Name** | `Currency` |
| **Theme Color** | `#059669` (Emerald) |
| **Background Color** | `#0f172a` (Slate 900) |
| **Display Mode** | `standalone` |

### Key Android & PWA Files:

- `public/manifest.json`: Web App Manifest with `package_name` and `related_applications` set to `tech.subhan.currencyexchange`.
- `public/sw.js`: Service worker caching static assets and API requests for offline conversions.
- `public/.well-known/assetlinks.json`: Digital Asset Links verification file for Android TWA (Trusted Web Activity).
- `twa-manifest.json`: Configuration file for building Android APK/AAB with [Google Bubblewrap](https://github.com/GoogleChromeLabs/bubblewrap).

### Generating an Android APK with Bubblewrap:

```bash
# 1. Install Bubblewrap CLI
npm install -g @bubblewrap/cli

# 2. Build Android project using twa-manifest.json
bubblewrap init --manifest=https://your-domain.com/manifest.json
bubblewrap build
```

---

## 🛠 Tech Stack

- **Framework**: [React 18](https://react.dev/) + [Vite](https://vitejs.dev/)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Data Source**: Exchange Rate API with offline baseline fallback

---

## 💻 Getting Started

### Prerequisites

- Node.js (version 18 or later recommended)
- npm or bun

### Installation

1. Clone or download the repository:
   ```bash
   git clone <repo-url>
   cd currency-exchange-app
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the local development server:
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` in your browser.

4. Build for production:
   ```bash
   npm run build
   ```
   The production-ready assets will be generated in the `dist/` directory.

---

## 📂 Project Structure

```
currency-exchange-app/
├── public/
│   ├── .well-known/
│   │   └── assetlinks.json    # Android Digital Asset Links
│   ├── icon-192.svg           # 192x192 PWA app icon
│   ├── icon-512.svg           # 512x512 maskable app icon
│   ├── manifest.json          # Web App Manifest (PWA)
│   └── sw.js                  # Service Worker for offline support
├── src/
│   ├── components/
│   │   ├── AlertsModal.tsx        # Price alerts manager modal
│   │   ├── AlertToast.tsx         # Notification toast banner
│   │   ├── CurrencyConverter.tsx  # Interactive converter & calculator
│   │   ├── CurrencyPickerModal.tsx# Currency search & selection modal
│   │   ├── FeaturedPairs.tsx      # Popular forex corridor widgets
│   │   ├── Header.tsx             # Navigation, theme toggle, install button
│   │   ├── InstallAppModal.tsx    # Installation guide & 1-click install
│   │   ├── RatesTable.tsx         # Filterable market table & CSV export
│   │   └── TrendPreview.tsx       # Historical performance & sparklines
│   ├── data/
│   │   └── currencies.ts          # Currencies metadata (flags, symbols, names)
│   ├── services/
│   │   ├── alertService.ts        # LocalStorage alerts & audio chime service
│   │   └── exchangeRateService.ts # Live API fetching & baseline cache
│   ├── types/
│   │   └── index.ts               # TypeScript data models
│   ├── App.tsx                    # Main app container & layout
│   ├── index.css                  # Tailwind styles & theme variables
│   └── main.tsx                   # App root & service worker registration
├── index.html                     # HTML shell & PWA headers
├── package.json                   # Dependencies and scripts
├── twa-manifest.json              # Android Bubblewrap TWA configuration
├── tsconfig.json                  # TypeScript compiler options
└── vite.config.ts                 # Vite bundler configuration
```

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).
