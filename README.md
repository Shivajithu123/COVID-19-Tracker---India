# COVID-19 Tracker India Testing Project

This repository contains manual testing documentation and Playwright TypeScript automation for the COVID-19 Tracker India web application.

The automation framework validates important UI and functional flows such as homepage loading, state dropdown behavior, COVID statistics cards, Leaflet map markers, map zoom and drag actions, Plotly chart visibility, chart legends, toolbar actions, chart downloads, cross-browser behavior, and data comparison between result cards and map popups.

## Tech Stack

- Playwright
- TypeScript
- Node.js
- dotenv
- Page Object Model

## Project Structure

```text
Covid-19-Tracker-India/
|
+-- pages/
|   +-- homepage.ts
|
+-- tests/
|   +-- covid-tracker.spec.ts
|   +-- config/
|   |   +-- environment.ts
|   +-- data/
|   |   +-- covid-data.ts
|   +-- utils/
|       +-- test-helpers.ts
|
+-- manual-testing/
|   +-- COVID-19-Tracker-Manual-Testing.xlsx
|
+-- reports/
|   +-- project-report/
|   |   +-- COVID-19-Tracker-Project-Report.pdf
|   +-- playwright-report/
|
+-- exports/
|   +-- covid-tracker-test-data.json
|
+-- .env.example
+-- .gitignore
+-- package.json
+-- package-lock.json
+-- playwright.config.ts
+-- README.md
```

## What Each Folder Contains

`pages/` contains the Page Object Model class for the COVID tracker homepage. It stores locators and reusable page actions.

`tests/` contains the Playwright test specification and supporting test code.

`tests/data/` contains reusable test data such as expected states, union territories, COVID stat labels, and environment-based state selection.

`tests/utils/` contains reusable helper functions for data extraction, CSS validation, font checks, and chart toolbar interactions.

`tests/config/` contains environment configuration used by the tests.

`manual-testing/` contains the manual testing Excel workbook. The workbook includes test scenarios, test cases, execution details, and bug reports.

`reports/` contains project documentation and generated Playwright HTML reports.

`exports/` contains exported JSON test data or supporting exported files.

## Environment Setup

Create a local `.env` file from `.env.example`.

```bash
cp .env.example .env
```

Example:

```env
chart_data_state=Kerala
PRODUCTION_URL=https://inerg-test.web.app/
```

Environment variables:

| Variable | Purpose |
|---|---|
| `PRODUCTION_URL` | Application URL used by `homepage.goto()` |
| `chart_data_state` | State used by the chart data printing test |

Do not commit `.env` to GitHub. Use `.env.example` for sample values.

## Installation

```bash
npm install
```

Install Playwright browsers if needed:

```bash
npx playwright install
```

## Running Tests

Run all configured browser projects:

```bash
npm test
```

Run Chromium tests:

```bash
npm run test:chromium
```

Run Firefox tests:

```bash
npm run test:firefox
```

Run WebKit tests:

```bash
npm run test:webkit
```

Run tests in headed mode:

```bash
npm run test:headed
```

Open the Playwright HTML report:

```bash
npm run test:report
```

## Single Worker Execution

This project uses:

```ts
workers: 1
```

The application contains heavy UI components such as Leaflet maps, Plotly charts, chart downloads, hover toolbars, and map gestures. Running many tests in parallel can make Firefox and WebKit unstable or slow during shutdown. Single-worker execution gives more reliable results for this suite.

## Cross-Browser Execution

The Playwright configuration includes:

- Chromium
- Firefox
- WebKit

Firefox and WebKit have extra timeout configured because map and chart interactions can take longer in those browsers.

## Known Failing Product Behaviors

Some tests may fail because they identify actual application issues:

- Union territories are missing from the dropdown.
- Plotly branding/logomark is visible.
- Font styles are inconsistent across visible text elements.

These failures are expected until the application is fixed.

## Manual Testing

Manual testing is documented in:

```text
manual-testing/COVID-19-Tracker-Manual-Testing.xlsx
```

The workbook includes:

- Test scenarios
- Test case report
- Execution status
- Bug report

## Author

QA automation and manual testing project for the COVID-19 Tracker India application.
