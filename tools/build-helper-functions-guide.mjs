import { chromium } from 'playwright';
import fs from 'node:fs/promises';
import path from 'node:path';

const outputDir = path.resolve('outputs');
const htmlPath = path.join(outputDir, 'playwright-helper-functions-guide.html');
const pdfPath = path.join(outputDir, 'playwright-helper-functions-guide.pdf');

const sections = [
  {
    title: 'Page Object Helpers: pages/homepage.ts',
    intro:
      'These helpers live inside CovidTrackerPage. They hide selector details and give the test file simple, readable actions like selectState, zoomInMap, and verifyChartsVisible.',
    functions: [
      {
        name: 'goto()',
        code: `async goto(): Promise<void> {
  await this.page.goto('https://inerg-test.web.app/');
  await this.page.waitForLoadState('networkidle');
}`,
        purpose: 'Opens the COVID tracker app and waits until the page has finished its main network activity.',
        keyIdea:
          'This keeps every test from repeating the app URL. If the URL changes later, you update it in one place.',
        usedFor: 'beforeEach setup before every test case.',
      },
      {
        name: 'verifyHomepageLoaded()',
        code: `async verifyHomepageLoaded(): Promise<void> {
  await expect(this.heading).toBeVisible();
  await expect(this.stateDropdown).toBeVisible();
  await expect(this.map).toBeVisible();
  await expect(this.mapZoomInButton).toBeVisible();
  await expect(this.mapZoomOutButton).toBeVisible();
}`,
        purpose: 'Checks that the most important homepage elements are visible.',
        keyIdea:
          'A good smoke helper should verify the page is usable, not just loaded. Here it checks the title, dropdown, map, and map controls.',
        usedFor: 'TC_27 cross-browser core behavior check.',
      },
      {
        name: 'selectState(stateName)',
        code: `async selectState(stateName: string): Promise<void> {
  await this.stateDropdown.selectOption({ label: stateName });
  await expect(this.resultsHeading).toHaveText(\`Results for \${stateName}\`);
  await expect(this.pieChart).toBeVisible();
  await expect(this.lineChart).toBeVisible();
}`,
        purpose: 'Selects a state from the dropdown and verifies that the app responds.',
        keyIdea:
          'The helper does both action and validation. It does not only select; it also confirms the result heading and charts appeared.',
        usedFor: 'State-based tests such as TC_12, TC_13, TC_14, TC_20, and TC_23.',
      },
      {
        name: 'verifyStateOptions(expectedStates)',
        code: `async verifyStateOptions(expectedStates: string[]): Promise<void> {
  for (const state of expectedStates) {
    await expect(this.stateDropdown.locator('option', { hasText: state })).toHaveCount(1);
  }
}`,
        purpose: 'Checks that each expected state or union territory appears exactly once in the dropdown.',
        keyIdea:
          'toHaveCount(1) is stronger than just visible: it catches both missing options and accidental duplicate options.',
        usedFor: 'TC_10 Indian states and TC_11 union territories.',
      },
      {
        name: 'getDropdownOptionLabels()',
        code: `async getDropdownOptionLabels(): Promise<string[]> {
  return this.stateDropdown.locator('option').evaluateAll((options) =>
    options
      .map((option) => option.textContent?.trim() ?? '')
      .filter(Boolean),
  );
}`,
        purpose: 'Returns all non-empty dropdown option labels as an array of strings.',
        keyIdea:
          'evaluateAll runs in the browser. map extracts option text, trim removes extra spaces, and filter(Boolean) removes blanks.',
        usedFor: 'Useful when debugging dropdown contents or comparing the full list.',
      },
      {
        name: 'verifyResultCardsVisible() and verifyResultCardVisible(statName)',
        code: `async verifyResultCardsVisible(): Promise<void> {
  await expect(this.resultCards).toHaveCount(4);
  await this.verifyResultCardVisible('Total Cases');
  await this.verifyResultCardVisible('Active Cases');
  await this.verifyResultCardVisible('Recovered');
  await this.verifyResultCardVisible('Deaths');
}

async verifyResultCardVisible(statName: CovidStat): Promise<void> {
  await expect(this.page.locator('p').filter({ hasText: statName })).toBeVisible();
}`,
        purpose: 'Verifies that all four COVID statistic cards are present.',
        keyIdea:
          'The CovidStat type limits valid stat names, reducing typo mistakes in tests.',
        usedFor: 'TC_12, TC_15, and TC_27.',
      },
      {
        name: 'getResultCardText(statName)',
        code: `async getResultCardText(statName: CovidStat): Promise<string> {
  return (await this.page.locator('p').filter({ hasText: statName }).innerText()).trim();
}`,
        purpose: 'Reads the visible text from a specific result card.',
        keyIdea:
          'innerText gives the user-visible value. trim removes accidental leading or trailing whitespace.',
        usedFor: 'Reusable for future data validation tests.',
      },
      {
        name: 'verifyChartsVisible()',
        code: `async verifyChartsVisible(): Promise<void> {
  await expect(this.pieChart).toBeVisible();
  await expect(this.lineChart).toBeVisible();
  await expect(this.pieChart.locator('.gtitle')).toHaveText('COVID-19 Distribution(Pie Chart)');
  await expect(this.lineChart.locator('.gtitle')).toHaveText('COVID-19 Cases : Line Chart Representation');
}`,
        purpose: 'Checks that both Plotly charts are visible and have the expected chart titles.',
        keyIdea:
          'A chart can exist but still be the wrong chart. Title checks make the assertion more meaningful.',
        usedFor: 'TC_27 and chart smoke coverage.',
      },
      {
        name: 'verifyLineChartLegendItems()',
        code: `async verifyLineChartLegendItems(): Promise<void> {
  await expect(this.lineChart.locator('.legendtext')).toContainText([
    'Total Cases',
    'Recovered',
    'Deaths',
    'Active Cases',
  ]);
}`,
        purpose: 'Verifies that the line chart legend shows all expected series names.',
        keyIdea:
          'The locator stays inside lineChart, so the test does not accidentally read legend text from another chart.',
        usedFor: 'TC_24 legend display.',
      },
      {
        name: 'clickLineChartLegendItem(itemName) and doubleClickLineChartLegendItem(itemName)',
        code: `async clickLineChartLegendItem(itemName: CovidStat): Promise<void> {
  await this.lineChart.locator('.legend .traces').filter({ hasText: itemName }).click();
}

async doubleClickLineChartLegendItem(itemName: CovidStat): Promise<void> {
  await this.lineChart.locator('.legend .traces').filter({ hasText: itemName }).dblclick();
}`,
        purpose: 'Clicks or double-clicks a Plotly line chart legend item.',
        keyIdea:
          'Single click usually hides or shows a series. Double click usually isolates one series and fades/hides the others.',
        usedFor: 'TC_25 double-click behavior and TC_26 single-click behavior.',
      },
      {
        name: 'clickLineChartToolbarOption(optionName), zoomInLineChart(), zoomOutLineChart()',
        code: `async clickLineChartToolbarOption(optionName: string): Promise<void> {
  await this.lineChart.hover();
  await this.lineChart.locator(\`.modebar-btn[data-title="\${optionName}"]\`).click();
}

async zoomInLineChart(): Promise<void> {
  await this.clickLineChartToolbarOption('Zoom in');
}

async zoomOutLineChart(): Promise<void> {
  await this.clickLineChartToolbarOption('Zoom out');
}`,
        purpose: 'Clicks Plotly toolbar controls by their data-title attribute.',
        keyIdea:
          'The chart is hovered first because Plotly toolbar buttons are often hidden until hover.',
        usedFor: 'Chart toolbar tests such as TC_22.',
      },
      {
        name: 'verifyMapMarkerVisible()',
        code: `async verifyMapMarkerVisible(): Promise<void> {
  await expect(this.mapMarker).toBeVisible();
}`,
        purpose: 'Checks that the Leaflet map marker, meaning the location pin/tag, is visible.',
        keyIdea:
          'In your app, selecting a state should show a marker on the map. This helper confirms that pin appears.',
        usedFor: 'TC_13 marker visibility for every selected state.',
      },
      {
        name: 'zoomInMap(clicks) and zoomOutMap(clicks)',
        code: `async zoomInMap(clicks = 1): Promise<void> {
  for (let index = 0; index < clicks; index += 1) {
    await this.mapZoomInButton.click();
  }
}

async zoomOutMap(clicks = 1): Promise<void> {
  for (let index = 0; index < clicks; index += 1) {
    await this.mapZoomOutButton.click();
  }
}`,
        purpose: 'Clicks the Leaflet map plus or minus zoom button one or more times.',
        keyIdea:
          'The default clicks = 1 makes the helper easy for normal use, while still supporting repeated clicks for boundary tests.',
        usedFor: 'TC_05 zoom behavior and TC_06 boundary behavior.',
      },
      {
        name: 'getMapZoom()',
        code: `async getMapZoom(): Promise<number> {
  return this.map.evaluate((mapElement) => {
    type LeafletElement = Element & { _leaflet_id?: number };
    const leafletId = (mapElement as LeafletElement)._leaflet_id;
    const leafletMaps = Object.values(window as unknown as Record<string, unknown>);

    const map = leafletMaps.find((value) => {
      const candidate = value as { _container?: LeafletElement; getZoom?: () => number };
      return candidate?._container === mapElement || candidate?._container?._leaflet_id === leafletId;
    }) as { getZoom?: () => number } | undefined;

    if (map?.getZoom) {
      return map.getZoom();
    }

    const zoomPane = mapElement.querySelector('.leaflet-zoom-animated') as HTMLElement | null;
    const transform = zoomPane?.style.transform ?? '';
    const scaleMatch = transform.match(/scale\\(([^)]+)\\)/);
    return scaleMatch ? Number(scaleMatch[1]) : Number.NaN;
  });
}`,
        purpose: 'Attempts to return the current Leaflet map zoom value.',
        keyIdea:
          'It first tries to find the real Leaflet map object and call getZoom(). If that is not available, it falls back to reading CSS scale from the map.',
        usedFor: 'Useful for stronger zoom assertions when the app exposes Leaflet internals reliably.',
      },
      {
        name: 'getMapMarkerBox()',
        code: `async getMapMarkerBox(): Promise<{ x: number; y: number } | null> {
  return this.mapMarker.boundingBox();
}`,
        purpose: 'Returns the marker position and size on the screen.',
        keyIdea:
          'A bounding box is useful for checking whether a marker moved after dragging the map.',
        usedFor: 'TC_08 map drag verification.',
      },
      {
        name: 'dragMap(deltaX, deltaY)',
        code: `async dragMap(deltaX = 140, deltaY = 80): Promise<void> {
  const box = await this.map.boundingBox();
  expect(box).not.toBeNull();

  const startX = box!.x + box!.width / 2;
  const startY = box!.y + box!.height / 2;
  await this.page.mouse.move(startX, startY);
  await this.page.mouse.down();
  await this.page.mouse.move(startX + deltaX, startY + deltaY, { steps: 8 });
  await this.page.mouse.up();
}`,
        purpose: 'Simulates a real mouse drag inside the map.',
        keyIdea:
          'It starts at the center of the map, holds the mouse down, moves in steps, and releases. Steps make the movement more natural.',
        usedFor: 'TC_08 map navigation by click and drag.',
      },
      {
        name: 'wheelMap(deltaY)',
        code: `async wheelMap(deltaY: number): Promise<void> {
  await this.map.hover();
  await this.page.mouse.wheel(0, deltaY);
}`,
        purpose: 'Simulates mouse-wheel zooming while the pointer is over the map.',
        keyIdea:
          'Negative deltaY usually scrolls up and zooms in. Positive deltaY usually scrolls down and zooms out.',
        usedFor: 'TC_07 mouse wheel zoom.',
      },
      {
        name: 'openMarkerPopup() and getPopupText()',
        code: `async openMarkerPopup(): Promise<Locator> {
  await this.mapMarker.click();
  const popup = this.page.locator('.leaflet-popup-content').filter({ hasText: /\\S/ }).last();
  await expect(popup).toBeVisible();
  return popup;
}

async getPopupText(): Promise<string> {
  return (await (await this.openMarkerPopup()).innerText()).trim();
}`,
        purpose: 'Opens the Leaflet marker popup and reads its visible text.',
        keyIdea:
          'filter({ hasText: /\\S/ }) ignores empty popup nodes. last() chooses the latest populated popup.',
        usedFor: 'TC_14 selected state popup check and TC_23 card-vs-popup data comparison.',
      },
      {
        name: 'getAllResultCardTexts()',
        code: `async getAllResultCardTexts(): Promise<string[]> {
  return this.resultCards.evaluateAll((cards) => cards.map((card) => card.textContent?.trim() ?? ''));
}`,
        purpose: 'Returns text from all result cards as a string array.',
        keyIdea:
          'This is useful when the test needs to compare all cards with another UI source, such as the map popup.',
        usedFor: 'TC_23 data comparison.',
      },
      {
        name: 'hoverLineChart() and hoverPieChart()',
        code: `async hoverLineChart(): Promise<void> {
  await this.lineChart.hover();
}

async hoverPieChart(): Promise<void> {
  await this.pieChart.hover();
}`,
        purpose: 'Moves the mouse over the selected chart.',
        keyIdea:
          'Hovering reveals Plotly modebar controls and tooltips.',
        usedFor: 'TC_17, TC_19, TC_21, and TC_29.',
      },
      {
        name: 'verifyPlotDownloadButtonVisible(chart)',
        code: `async verifyPlotDownloadButtonVisible(chart: Locator = this.lineChart): Promise<void> {
  await chart.hover();
  await expect(chart.locator('.modebar-btn[data-title="Download plot as a png"]')).toBeVisible();
}`,
        purpose: 'Checks that the Plotly PNG download button appears on hover.',
        keyIdea:
          'The chart parameter defaults to lineChart but can accept another chart locator.',
        usedFor: 'TC_17 download option visibility.',
      },
      {
        name: 'hoverPlotDownloadButton(chart)',
        code: `async hoverPlotDownloadButton(chart: Locator = this.lineChart): Promise<void> {
  await chart.hover();
  await chart.locator('.modebar-btn[data-title="Download plot as a png"]').hover();
}`,
        purpose: 'Hovers directly over the Plotly camera/download button.',
        keyIdea:
          'This is the step needed before checking the download tooltip behavior.',
        usedFor: 'TC_18 download tooltip.',
      },
      {
        name: 'downloadPlot(chart)',
        code: `async downloadPlot(chart: Locator = this.lineChart) {
  await chart.hover();
  const downloadPromise = this.page.waitForEvent('download');
  await chart.locator('.modebar-btn[data-title="Download plot as a png"]').click();
  return downloadPromise;
}`,
        purpose: 'Clicks the Plotly download button and returns the Playwright Download object.',
        keyIdea:
          'waitForEvent is created before clicking. That prevents the test from missing a fast download event.',
        usedFor: 'TC_20 PNG download verification.',
      },
      {
        name: 'verifyPlotlyLogoHidden()',
        code: `async verifyPlotlyLogoHidden(): Promise<void> {
  await expect(this.plotlyLogo).toHaveCount(0);
}`,
        purpose: 'Checks that Plotly branding/logomark elements are not present.',
        keyIdea:
          'This is a negative UI assertion. The expected count is zero.',
        usedFor: 'TC_19 and TC_29 known product bug coverage.',
      },
      {
        name: 'verifyNoHorizontalOverflow()',
        code: `async verifyNoHorizontalOverflow(): Promise<void> {
  const hasHorizontalOverflow = await this.page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
  );

  expect(hasHorizontalOverflow).toBe(false);
}`,
        purpose: 'Checks that the page does not have unwanted horizontal scrolling.',
        keyIdea:
          'scrollWidth is the full content width. clientWidth is the visible viewport width. If scrollWidth is larger, something overflows horizontally.',
        usedFor: 'Layout regression checks.',
      },
    ],
  },
  {
    title: 'Spec Helpers: tests/covid-tracker.spec.ts',
    intro:
      'These helpers are local to the test file. They support data cleanup, CSS inspection, font consistency checks, and Plotly toolbar interaction.',
    functions: [
      {
        name: 'extractNumber(text)',
        code: `function extractNumber(text: string): string {
  return text.replace(/[^\\d]/g, '');
}`,
        purpose: 'Keeps only numeric characters from a string.',
        keyIdea:
          'The regular expression /[^\\d]/g means every character that is not a digit. Replacing those characters with empty text leaves only numbers.',
        usedFor: 'TC_23 comparison between result-card values and marker-popup values.',
      },
      {
        name: 'expectUsableCssValue(locator, property)',
        code: `async function expectUsableCssValue(locator: Locator, property: string): Promise<string> {
  const value = await locator.evaluate((element, cssProperty) => {
    return window.getComputedStyle(element).getPropertyValue(cssProperty as string);
  }, property);

  expect(value.trim(), \`\${property} should be available\`).not.toBe('');
  return value;
}`,
        purpose: 'Reads a computed CSS property value and confirms it is not blank.',
        keyIdea:
          'getComputedStyle returns the final CSS after stylesheets, browser defaults, and inheritance have been applied.',
        usedFor: 'TC_02 font size and TC_03 title color checks.',
      },
      {
        name: 'getFontFamilies(page)',
        code: `async function getFontFamilies(page: Page): Promise<string[]> {
  return page.locator('body *:visible').evaluateAll((elements) => {
    return Array.from(
      new Set(
        elements
          .filter((element) => (element.textContent ?? '').trim().length > 0)
          .map((element) => window.getComputedStyle(element).fontFamily),
      ),
    );
  });
}`,
        purpose: 'Collects the unique font-family values used by visible text elements.',
        keyIdea:
          'filter keeps only elements with actual text. map reads their fontFamily. Set removes duplicates.',
        usedFor: 'TC_28 font consistency check.',
      },
      {
        name: 'clickVisibleToolbarButtons(chart)',
        code: `async function clickVisibleToolbarButtons(chart: Locator): Promise<void> {
  await chart.hover();
  const buttons = chart.locator('.modebar-btn:visible');
  const count = await buttons.count();

  expect(count, 'line chart should expose toolbar buttons on hover').toBeGreaterThan(0);

  for (let index = 0; index < count; index += 1) {
    const button = buttons.nth(index);
    const title = await button.getAttribute('data-title');

    if (!title || title.includes('Download plot') || title.includes('Produced with Plotly')) {
      continue;
    }

    await button.click({ trial: true });
    await button.click();
  }
}`,
        purpose: 'Finds visible Plotly toolbar buttons and clicks the usable controls.',
        keyIdea:
          'It skips download because that triggers a file download, and skips Plotly branding because it is not a chart control. trial click checks clickability before the real click.',
        usedFor: 'TC_22 toolbar control functionality.',
      },
    ],
  },
];

function escapeHtml(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function functionCard(item) {
  return `
    <article class="card">
      <h3>${escapeHtml(item.name)}</h3>
      <pre><code>${escapeHtml(item.code)}</code></pre>
      <div class="detail"><strong>Purpose:</strong> ${escapeHtml(item.purpose)}</div>
      <div class="detail"><strong>Senior tutor note:</strong> ${escapeHtml(item.keyIdea)}</div>
      <div class="detail"><strong>Used for:</strong> ${escapeHtml(item.usedFor)}</div>
    </article>
  `;
}

const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8">
  <title>Playwright Helper Functions Guide</title>
  <style>
    @page {
      size: Letter;
      margin: 0.7in;
    }
    * {
      box-sizing: border-box;
    }
    body {
      font-family: Calibri, Arial, sans-serif;
      color: #172033;
      line-height: 1.32;
      margin: 0;
      background: #ffffff;
      font-size: 10.5pt;
    }
    .cover {
      border-bottom: 2px solid #2E74B5;
      padding-bottom: 18px;
      margin-bottom: 18px;
    }
    h1 {
      font-size: 25pt;
      color: #0B2545;
      margin: 0 0 8px;
      line-height: 1.08;
    }
    .subtitle {
      color: #4B5563;
      font-size: 11.5pt;
      margin: 0 0 12px;
    }
    .meta {
      display: grid;
      grid-template-columns: 1.25in 1fr;
      gap: 4px 10px;
      font-size: 9.5pt;
      color: #374151;
      margin-top: 10px;
    }
    h2 {
      font-size: 16pt;
      color: #2E74B5;
      border-bottom: 1px solid #D7E2F0;
      margin: 24px 0 8px;
      padding-bottom: 4px;
      break-after: avoid;
    }
    h3 {
      font-size: 12.5pt;
      color: #1F4D78;
      margin: 0 0 7px;
      break-after: avoid;
    }
    p {
      margin: 0 0 8px;
    }
    .note {
      background: #F4F6F9;
      border-left: 4px solid #2E74B5;
      padding: 10px 12px;
      margin: 14px 0;
    }
    .section-intro {
      color: #374151;
      margin-bottom: 12px;
    }
    .card {
      border: 1px solid #D7E2F0;
      border-radius: 6px;
      padding: 10px 12px;
      margin: 0 0 12px;
      break-inside: avoid;
    }
    pre {
      background: #111827;
      color: #F9FAFB;
      border-radius: 5px;
      padding: 9px 10px;
      margin: 0 0 8px;
      white-space: pre-wrap;
      overflow-wrap: anywhere;
      font-family: Consolas, "Courier New", monospace;
      font-size: 7.7pt;
      line-height: 1.25;
    }
    .detail {
      margin: 4px 0;
    }
    strong {
      color: #0B2545;
    }
    .toc {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 6px 18px;
      margin-top: 10px;
      font-size: 9.5pt;
    }
    .toc div {
      border-bottom: 1px dotted #CBD5E1;
      padding-bottom: 3px;
    }
    .footer-note {
      color: #6B7280;
      font-size: 9pt;
      margin-top: 20px;
    }
  </style>
</head>
<body>
  <section class="cover">
    <h1>Playwright Helper Functions Guide</h1>
    <p class="subtitle">Senior coding tutor notes for the COVID-19 Tracker India automation project.</p>
    <div class="meta">
      <strong>Project</strong><span>COVID-19 Tracker India</span>
      <strong>Files</strong><span>pages/homepage.ts and tests/covid-tracker.spec.ts</span>
      <strong>Purpose</strong><span>Understand every helper function, what it does, why it exists, and which test cases use it.</span>
    </div>
  </section>

  <div class="note">
    <strong>How to read this guide:</strong> first read the Purpose, then the Senior tutor note, then the code. Do not memorize selectors first. Understand the testing intention first; selectors are just the implementation detail.
  </div>

  <h2>Quick Contents</h2>
  <div class="toc">
    ${sections
      .flatMap((section) => section.functions.map((item) => `<div>${escapeHtml(item.name)}</div>`))
      .join('')}
  </div>

  ${sections
    .map(
      (section) => `
      <h2>${escapeHtml(section.title)}</h2>
      <p class="section-intro">${escapeHtml(section.intro)}</p>
      ${section.functions.map(functionCard).join('')}
    `,
    )
    .join('')}

  <p class="footer-note">Prepared as a reference guide for Playwright TypeScript automation helpers.</p>
</body>
</html>`;

await fs.mkdir(outputDir, { recursive: true });
await fs.writeFile(htmlPath, html, 'utf8');

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 1600 } });
await page.goto(`file://${htmlPath.replaceAll('\\', '/')}`);
await page.pdf({
  path: pdfPath,
  format: 'Letter',
  printBackground: true,
  margin: { top: '0.7in', right: '0.7in', bottom: '0.7in', left: '0.7in' },
});
await page.screenshot({ path: path.join(outputDir, 'playwright-helper-functions-guide-preview.png'), fullPage: false });
await browser.close();

console.log(pdfPath);
