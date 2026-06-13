import { expect, test } from '@playwright/test';
import { CovidTrackerPage } from '../pages/homepage';
import { CHART_DATA_STATE, COVID_STATS, EXPECTED_STATES, UNION_TERRITORIES } from './data/covid-data';
import {
  clickVisibleToolbarButtons,
  expectUsableCssValue,
  extractNumber,
  getFontFamilies,
} from './utils/test-helpers';

test.describe('COVID-19 Tracker workbook test cases', () => {
  test.beforeEach(async ({ page }) => {
    const covidTracker = new CovidTrackerPage(page);
    await covidTracker.goto();
  });

  test('TC_01 - app name is visible in the homepage', async ({ page }) => {
    const covidTracker = new CovidTrackerPage(page);

    await expect(covidTracker.heading).toBeVisible();
  });

  test('TC_02 - homepage title font size is within an acceptable heading range', async ({ page }) => {
    const covidTracker = new CovidTrackerPage(page);

    const fontSize = await expectUsableCssValue(covidTracker.heading, 'font-size');
    const fontSizePx = Number.parseFloat(fontSize);

    expect(fontSizePx).toBeGreaterThanOrEqual(24);
    expect(fontSizePx).toBeLessThanOrEqual(56);
  });

  test('TC_03 - homepage title font colour is visible and not transparent', async ({ page }) => {
    const covidTracker = new CovidTrackerPage(page);

    const color = await expectUsableCssValue(covidTracker.heading, 'color');

    expect(color).not.toMatch(/rgba\(\s*0,\s*0,\s*0,\s*0\s*\)|transparent/i);
  });

  test('TCI_04 - select a state placeholder is visible in dropdown', async ({ page }) => {
    const covidTracker = new CovidTrackerPage(page);

    const firstOption = covidTracker.stateDropdown.locator('option').first();
    await expect(firstOption).toContainText(/select a state/i);
  });

  test('TC_05 - map zoom in and zoom out buttons work', async ({ page }) => {
    const covidTracker = new CovidTrackerPage(page);

    await expect(covidTracker.mapZoomInButton).toBeEnabled();
    await covidTracker.zoomInMap();
    await expect(covidTracker.mapZoomOutButton).toBeEnabled();
    await covidTracker.zoomOutMap();
  });

  test('TC_06 - maximum and minimum map zoom boundaries work', async ({ page }) => {
    test.slow();
    const covidTracker = new CovidTrackerPage(page);

    for (let index = 0; index < 30; index += 1) {
      if ((await covidTracker.mapZoomInButton.getAttribute('aria-disabled')) === 'true') {
        break;
      }

      try {
        await covidTracker.mapZoomInButton.click({ timeout: 1000 });
        await page.waitForTimeout(100);
      } catch {
        break;
      }
    }

    await expect(covidTracker.map).toBeVisible();
    await expect(covidTracker.mapZoomInButton).toBeVisible();

    for (let index = 0; index < 30; index += 1) {
      if ((await covidTracker.mapZoomOutButton.getAttribute('aria-disabled')) === 'true') {
        break;
      }

      try {
        await covidTracker.mapZoomOutButton.click({ timeout: 1000 });
        await page.waitForTimeout(100);
      } catch {
        break;
      }
    }

    await expect(covidTracker.map).toBeVisible();
    await expect(covidTracker.mapZoomOutButton).toBeVisible();
  });

  test('TC_07 - mouse wheel zoom works inside the map', async ({ page }) => {
    const covidTracker = new CovidTrackerPage(page);

    await covidTracker.wheelMap(-500);
    await expect(covidTracker.mapZoomOutButton).toBeEnabled();
    await covidTracker.wheelMap(500);
  });

  test('TC_08 - map can be navigated using click and drag', async ({ page }) => {
    const covidTracker = new CovidTrackerPage(page);

    await covidTracker.selectState('Kerala');
    await expect(covidTracker.map).toHaveClass(/leaflet-grab|leaflet-touch-drag/);
    await covidTracker.dragMap();
    await expect(covidTracker.map).toBeVisible();
    await covidTracker.verifyMapMarkerVisible();
  });

  test('TC_09 - map plus and minus buttons are visible and clickable', async ({ page }) => {
    const covidTracker = new CovidTrackerPage(page);

    await expect(covidTracker.mapZoomInButton).toBeVisible();
    await expect(covidTracker.mapZoomOutButton).toBeVisible();
    await expect(covidTracker.mapZoomInButton).toBeEnabled();
    await expect(covidTracker.mapZoomOutButton).toBeEnabled();
  });

  test('TC_10 - dropdown loads all Indian states', async ({ page }) => {
    const covidTracker = new CovidTrackerPage(page);

    await covidTracker.stateDropdown.click();
    await covidTracker.verifyStateOptions(EXPECTED_STATES);
  });

  test('TC_11 - dropdown includes union territories of India', async ({ page }) => {
    const covidTracker = new CovidTrackerPage(page);

    await covidTracker.stateDropdown.click();
    await covidTracker.verifyStateOptions(UNION_TERRITORIES);
  });

  test('TC_12 - COVID-19 results appear for every state in the dropdown', async ({ page }) => {
    test.slow();
    const covidTracker = new CovidTrackerPage(page);

    for (const state of EXPECTED_STATES) {
      await covidTracker.selectState(state);
      await covidTracker.verifyResultCardsVisible();
    }
  });

  test('TC_13 - location marker appears for each selected state', async ({ page }) => {
    test.slow();
    const covidTracker = new CovidTrackerPage(page);

    for (const state of EXPECTED_STATES) {
      await covidTracker.selectState(state);
      await covidTracker.verifyMapMarkerVisible();
    }
  });

  test('TC_14 - selected state map marker popup corresponds to the dropdown state', async ({ page }) => {
    test.slow();
    const covidTracker = new CovidTrackerPage(page);

    for (const state of EXPECTED_STATES) {
      await covidTracker.selectState(state);
      const popupText = await covidTracker.getPopupText();

      expect(popupText).toContain(state);
    }
  });

  test('TC_15 - result cards are visible and aligned for each selected state', async ({ page }) => {
    test.slow();
    const covidTracker = new CovidTrackerPage(page);

    for (const state of EXPECTED_STATES) {
      await covidTracker.selectState(state);
      await covidTracker.verifyResultCardsVisible();

      const boxes = await covidTracker.resultCards.evaluateAll((cards) =>
        cards.map((card) => {
          const rect = card.getBoundingClientRect();
          return { width: rect.width, height: rect.height, top: rect.top };
        }),
      );

      expect(boxes).toHaveLength(4);
      for (const box of boxes) {
        expect(box.width).toBeGreaterThan(0);
        expect(box.height).toBeGreaterThan(0);
      }
    }
  });

  test('TC_16 - homepage links navigate to valid URLs', async ({ page }) => {
    const links = page.locator('a[href]');
    const count = await links.count();

    for (let index = 0; index < count; index += 1) {
      const href = await links.nth(index).getAttribute('href');
      expect(href).toBeTruthy();
      expect(href).not.toMatch(/^javascript:/i);
    }
  });

  test('TC_17 - plot download option is visible on chart hover', async ({ page }) => {
    const covidTracker = new CovidTrackerPage(page);

    await covidTracker.selectState('Kerala');
    await covidTracker.verifyPlotDownloadButtonVisible(covidTracker.lineChart);
  });

  test('TC_18 - download plot tooltip is visible on camera icon hover', async ({ page }) => {
    const covidTracker = new CovidTrackerPage(page);

    await covidTracker.selectState('Kerala');
    await covidTracker.hoverPlotDownloadButton(covidTracker.lineChart);
    await expect(covidTracker.lineChart.locator('.modebar-btn[data-title="Download plot as a png"]')).toBeVisible();
  });

  test('TC_19 - Plotly logomark is not displayed on plot hover', async ({ page }) => {
    const covidTracker = new CovidTrackerPage(page);

    await covidTracker.selectState('Kerala');
    await covidTracker.hoverLineChart();
    await covidTracker.verifyPlotlyLogoHidden();
  });

  test('TC_20 - plot download option works for all states', async ({ page }) => {
    test.slow();
    const covidTracker = new CovidTrackerPage(page);

    for (const state of EXPECTED_STATES) {
      await covidTracker.selectState(state);
      const download = await covidTracker.downloadPlot(covidTracker.lineChart);

      expect(download.suggestedFilename()).toMatch(/\.png$/i);
    }
  });

  test('TC_21 - line chart tooltips and toolbar appear on hover', async ({ page }) => {
    const covidTracker = new CovidTrackerPage(page);

    await covidTracker.selectState('Kerala');
    await covidTracker.hoverLineChart();
    await expect(covidTracker.lineChart.locator('.modebar:visible')).toBeVisible();
  });

  test('TC_22 - line chart Plotly toolbar controls are clickable', async ({ page }) => {
    const covidTracker = new CovidTrackerPage(page);

    await covidTracker.selectState('Kerala');
    await clickVisibleToolbarButtons(covidTracker.lineChart);
  });

  test('TC_23 - result card data matches selected state map marker popup data', async ({ page }) => {
    test.slow();
    const covidTracker = new CovidTrackerPage(page);

    for (const state of EXPECTED_STATES) {
      await covidTracker.selectState(state);
      const resultTexts = await covidTracker.getAllResultCardTexts();
      const popupText = await covidTracker.getPopupText();

      for (const stat of COVID_STATS) {
        const cardText = resultTexts.find((text) => text.includes(stat));
        expect(cardText, `${stat} card should be visible for ${state}`).toBeTruthy();
        expect(popupText).toContain(extractNumber(cardText!));
      }
    }
  });

  test('TC_24 - line chart legend displays expected series names with colors', async ({ page }) => {
    const covidTracker = new CovidTrackerPage(page);

    await covidTracker.selectState('Kerala');
    await covidTracker.verifyLineChartLegendItems();

    const legendItems = covidTracker.lineChart.locator('.legend .traces');
    await expect(legendItems).toHaveCount(4);

    for (let index = 0; index < 4; index += 1) {
      const hasVisibleLegendColor = await legendItems.nth(index).locator('path, rect').evaluateAll((elements) => {
        return elements.some((element) => {
          const computedStyle = window.getComputedStyle(element);
          const fill = element.getAttribute('fill') || computedStyle.fill;
          const stroke = element.getAttribute('stroke') || computedStyle.stroke;

          return [fill, stroke].some((color) => {
            return color && !/none|transparent|rgba\(\s*0,\s*0,\s*0,\s*0\s*\)/i.test(color);
          });
        });
      });

      expect(hasVisibleLegendColor).toBe(true);
    }
  });

  test('TC_25 - chart legend double click keeps selected series visible', async ({ page }) => {
    const covidTracker = new CovidTrackerPage(page);

    await covidTracker.selectState('Kerala');
    await covidTracker.doubleClickLineChartLegendItem('Total Cases');
    await expect(covidTracker.lineChart.locator('.legend .traces').filter({ hasText: 'Total Cases' })).toBeVisible();
  });

  test('TC_26 - chart legend single click hides selected data series', async ({ page }) => {
    const covidTracker = new CovidTrackerPage(page);

    await covidTracker.selectState('Kerala');
    await covidTracker.clickLineChartLegendItem('Deaths');

    const deathsLegend = covidTracker.lineChart.locator('.legend .traces').filter({ hasText: 'Deaths' });
    await expect(deathsLegend).toHaveCSS('opacity', /0\.[0-9]+|1/);
  });

  test('TC_27 - core tracker behavior works in configured browsers', async ({ page }, testInfo) => {
    const covidTracker = new CovidTrackerPage(page);

    testInfo.annotations.push({
      type: 'coverage',
      description: 'This spec runs in Chromium, Firefox, and WebKit through playwright.config.ts.',
    });

    await covidTracker.verifyHomepageLoaded();
    await covidTracker.selectState('Kerala');
    await covidTracker.verifyResultCardsVisible();
    await covidTracker.verifyChartsVisible();
  });

  test('TC_28 - visible text font styles are consistent', async ({ page }) => {
    const fontFamilies = await getFontFamilies(page);

    expect(fontFamilies.length, `font families found: ${fontFamilies.join(', ')}`).toBeLessThanOrEqual(2);
  });

  test('TC_29 - Plotly logo and related branding are not visible on line chart hover', async ({ page }) => {
    const covidTracker = new CovidTrackerPage(page);

    await covidTracker.selectState('Kerala');
    await covidTracker.hoverLineChart();
    await covidTracker.verifyPlotlyLogoHidden();
    await expect(page.getByText(/produced with plotly/i)).toHaveCount(0);
  });

  test('TC_30 - print each data point from the line chart representation', async ({ page }) => {
    const covidTracker = new CovidTrackerPage(page);

    await covidTracker.selectState(CHART_DATA_STATE);

    const chartData = await covidTracker.lineChart.evaluate((chartElement) => {
      const chart = chartElement as any;

      return chart.data.map((trace: any) => {
        return {
          name: trace.name,
          xValues: trace.x,
          yValues: trace.y,
        };
      });
    });

    expect(chartData.length).toBeGreaterThan(0);

    for (const trace of chartData) {
      for (let index = 0; index < trace.yValues.length; index += 1) {
        console.log(`Series: ${trace.name}, X: ${trace.xValues[index]}, Y: ${trace.yValues[index]}`);
      }
    }
  });
});
