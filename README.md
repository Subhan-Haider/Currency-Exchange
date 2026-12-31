<p align="center">
  <img src="public/flag-globe.png" width="104" alt="Currency Exchange globe logo built from country flags" />
</p>

<h1 align="center">Currency Exchange</h1>

<p align="center">
  Convert currencies, compare exchange rates, and plan international spending.
</p>

<p align="center">
  <a href="https://exchange.subhan.tech"><strong>Visit website</strong></a> ·
  <a href="#screenshots"><strong>Screenshots</strong></a> ·
  <a href="#features"><strong>Features</strong></a> ·
  <a href="#getting-started"><strong>Getting started</strong></a> ·
  <a href="#data-and-offline-support"><strong>Data sources</strong></a> ·
  <a href="public/llms.txt"><strong>AI-readable guide</strong></a>
</p>

<p align="center">
  React 18 · TypeScript · Vite · Tailwind CSS · Progressive Web App
</p>

![Currency converter with an interactive historical rate chart and multi-currency comparison](docs/screenshots/01-converter.jpg)

Currency Exchange is a responsive foreign currency converter with **55 selectable currencies**, historical exchange rate charts, multi-currency comparisons, and a collection of practical tools for international spending. Currency selection includes recognizable country flags, searchable currency names, and saved favorites.

## Features

| Feature | What you can do |
| --- | --- |
| **Currency converter** | Enter an amount, select any supported currency pair, swap directions, and copy the result. |
| **Rate history** | Explore daily reference rates over 7, 30, or 90 days, with period highs, lows and percentage changes. |
| **Multi-currency comparison** | Convert the same amount into several currencies at once, add and remove currencies, and save your comparison list. |
| **Fee calculator** | Estimate the converted amount after percentage-based and fixed exchange fees. |
| **Travel mode** | Convert prices abroad back into your home currency and use quick price presets. |
| **Rate alerts** | Create target-rate alerts above or below a threshold, pause or resume them, and enable browser notifications. |
| **Favorites** | Save frequently used currencies and quickly access them in searchable flag pickers. |
| **Conversion history** | Review and reuse up to 50 recent calculations saved on the current device. |
| **Historical converter** | Check the most recent published reference rate on or before a selected date. |
| **Responsive design** | Use the site on narrow or wide screens, with a light or dark theme. |

## Screenshots

The following screenshots were captured from the current development build. Prices and historical rates shown are example values from that capture.

### Main converter

[View the full dashboard screenshot](docs/screenshots/01-converter.jpg).

### Exchange tools

Each tool has a dedicated page, with shared navigation and independent controls.

| Fee calculator | Travel mode |
| --- | --- |
| [![Fee calculator](docs/screenshots/02-fee-calculator.jpg)](docs/screenshots/02-fee-calculator.jpg) | [![Travel mode](docs/screenshots/03-travel-mode.jpg)](docs/screenshots/03-travel-mode.jpg) |
| Calculate fees and the final amount received. | Compare local prices with your home currency. |

| Rate alerts | Favorites |
| --- | --- |
| [![Rate alerts](docs/screenshots/04-rate-alerts.jpg)](docs/screenshots/04-rate-alerts.jpg) | [![Favorites](docs/screenshots/05-favorites.jpg)](docs/screenshots/05-favorites.jpg) |
| Monitor exchange rate targets. | Manage a personal currency shortlist. |

| Conversion history | Historical converter |
| --- | --- |
| [![Conversion history](docs/screenshots/06-conversion-history.jpg)](docs/screenshots/06-conversion-history.jpg) | [![Historical converter](docs/screenshots/07-historical-rates.jpg)](docs/screenshots/07-historical-rates.jpg) |
| Revisit previous conversions. | Look up rates for a selected date. |

### Additional views

| Searchable currency picker | Dark mode |
| --- | --- |
| [![Flag-based currency picker](docs/screenshots/08-currency-picker.jpg)](docs/screenshots/08-currency-picker.jpg) | [![Dark mode converter](docs/screenshots/09-dark-mode.jpg)](docs/screenshots/09-dark-mode.jpg) |

<details>
<summary><strong>View the compact responsive layout</strong></summary>

<p align="center">
  <img src="docs/screenshots/10-compact-layout.jpg" width="350" alt="Responsive currency converter, charts, and comparisons in a narrow viewport" />
</p>
</details>

[Browse all screenshot files](docs/screenshots/)

## Pages and navigation

Each exchange tool has a dedicated canonical page URL. Older hash-based links redirect to the corresponding page. The following routes work when the app runs locally or is hosted on a static website.

| Page | Route |
| --- | --- |
| Converter and comparison | `/` |
| Fee calculator | `/tools/fee-calculator/` |
| Travel mode | `/tools/travel-mode/` |
| Rate alerts | `/tools/rate-alerts/` |
| Favorite currencies | `/tools/favorites/` |
| Conversion history | `/tools/conversion-history/` |
| Historical converter | `/tools/historical-converter/` |

## Getting started

### Prerequisites

- Node.js 18 or later
- npm

### Run locally

```bash
git clone https://github.com/Subhan-Haider/Currency-Exchange.git
cd Currency-Exchange
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Vite prints the actual port if the configured port is occupied.

### Build and preview

```bash
npm run build
npm run preview
```

The production build is generated in `dist/`. It contains an HTML entry for every tool, with dedicated page metadata and canonical URLs, plus the sitemap, robots.txt, and llms.txt. Deploy that directory to a static web host.

## Technology stack

| Layer | Technology |
| --- | --- |
| UI | [React 18](https://react.dev/) |
| Language | [TypeScript](https://www.typescriptlang.org/) |
| Build | [Vite](https://vitejs.dev/) |
| Styling | [Tailwind CSS](https://tailwindcss.com/) |
| Icons | [Lucide React](https://lucide.dev/) |
| Storage | Browser Local Storage |
| Installable web app | Web App Manifest and Service Worker |

## Data and offline support

- **Current exchange rates:** [Open ExchangeRate-API](https://www.exchangerate-api.com/docs/free). Rates are cached locally for up to 15 minutes to reduce repeated requests and can be refreshed manually.
- **Historical reference rates:** [Frankfurter](https://frankfurter.dev/). The history chart and historical converter use dated reference rates.
- **Offline conversion:** the production service worker caches the app shell and previously accessed assets. The converter can use built-in estimated baseline rates when the current rate provider is unavailable.
- **Rate alerts:** thresholds are checked when current rates are loaded or refreshed, including periodic checks while the site remains open. Browser notifications require permission.
- **Saved preferences:** comparison lists, favorite currencies, conversion history, and rate alerts are stored on the current device.

## Progressive Web App and Android

The repository includes configuration for an installable PWA and an Android Trusted Web Activity (TWA).

| Setting | Value |
| --- | --- |
| Website | [exchange.subhan.tech](https://exchange.subhan.tech) |
| Sitemap | [sitemap.xml](https://exchange.subhan.tech/sitemap.xml) |
| Android application ID | `tech.subhan.currencyexchange` |
| Application name | Currency Exchange Rates |
| Short name | Currency |
| Display mode | Standalone |
| Theme color | `#11664f` |

Key files:

- [Web App Manifest](public/manifest.json)
- [Service worker](public/sw.js)
- [Android Digital Asset Links](public/.well-known/assetlinks.json)
- [Bubblewrap TWA configuration](twa-manifest.json)

The TWA configuration can be used with [Google Bubblewrap](https://github.com/GoogleChromeLabs/bubblewrap) to prepare an Android APK or app bundle when the hosting and signing configuration is set up.

## Project structure

```text
Currency-Exchange/
├── docs/
│   └── screenshots/              # All page screenshots
├── public/
│   ├── flags/                    # Currency flag images
│   ├── flag-globe.png             # Globe logo
│   ├── manifest.json              # PWA manifest
│   ├── sw.js                      # Production service worker
│   └── .well-known/assetlinks.json
├── src/
│   ├── components/
│   │   ├── CurrencyConverter.tsx  # Main converter
│   │   ├── CurrencyComparison.tsx # Multi-currency comparison
│   │   ├── CurrencyPickerModal.tsx
│   │   ├── ExchangeTools.tsx      # All six tools
│   │   ├── TrendPreview.tsx       # Historical rate chart
│   │   ├── AlertToast.tsx
│   │   └── Header.tsx
│   ├── data/currencies.ts         # Currency metadata and offline rates
│   ├── services/                 # Rates, alerts and saved preferences
│   ├── App.tsx                    # App state and navigation
│   ├── index.css                  # Shared design and theming
│   └── types.ts
├── twa-manifest.json
├── package.json
└── vite.config.ts
```

## Credits

- Country flag artwork from [Flag Icons](https://flagicons.lipis.dev/) under its [MIT license](public/flag-icons-LICENSE.txt).
- Current exchange rates from [ExchangeRate-API](https://www.exchangerate-api.com/).
- Historical reference rates from [Frankfurter](https://frankfurter.dev/).

<p align="center">
  <strong>Currency Exchange</strong> · <a href="https://exchange.subhan.tech">exchange.subhan.tech</a>
</p>
