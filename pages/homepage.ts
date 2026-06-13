import { Page, Locator } from '@playwright/test';
import { expect } from '@playwright/test';
import { PRODUCTION_URL } from '../tests/config/environment';

export type CovidStat = 'Total Cases' | 'Active Cases' | 'Recovered' | 'Deaths';

export class CovidTrackerPage {
  readonly page: Page;
  readonly heading: Locator;
  readonly stateDropdown: Locator;
  readonly resultsHeading: Locator;
  readonly resultCards: Locator;
  readonly pieChart: Locator;
  readonly lineChart: Locator;
  readonly map: Locator;
  readonly mapZoomInButton: Locator;
  readonly mapZoomOutButton: Locator;
  readonly mapMarker: Locator;
  readonly plotlyLogo: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.getByRole('heading', { name: 'COVID-19 Tracker - India' });
    this.stateDropdown = page.locator('select');
    this.resultsHeading = page.locator('h2');
    this.resultCards = page.locator('p');
    this.pieChart = page.locator('.js-plotly-plot').nth(0);
    this.lineChart = page.locator('.js-plotly-plot').nth(1);
    this.map = page.locator('.leaflet-container');
    this.mapZoomInButton = page.getByRole('button', { name: 'Zoom in' });
    this.mapZoomOutButton = page.getByRole('button', { name: 'Zoom out' });
    this.mapMarker = page.locator('.leaflet-marker-icon');
    this.plotlyLogo = page.locator('.modebar-btn[data-title*="Plotly"], .plotlyjsicon');
  }

  async goto(): Promise<void> {
    await this.page.goto(PRODUCTION_URL);
    await this.page.waitForLoadState('networkidle');
  }

  async verifyHomepageLoaded(): Promise<void> {
    await expect(this.heading).toBeVisible();
    await expect(this.stateDropdown).toBeVisible();
    await expect(this.map).toBeVisible();
    await expect(this.mapZoomInButton).toBeVisible();
    await expect(this.mapZoomOutButton).toBeVisible();
  }

  async selectState(stateName: string): Promise<void> {
    await this.stateDropdown.selectOption({ label: stateName });
    await expect(this.resultsHeading).toHaveText(`Results for ${stateName}`);
    await expect(this.pieChart).toBeVisible();
    await expect(this.lineChart).toBeVisible();
  }

  async verifyStateOptions(expectedStates: string[]): Promise<void> {
    for (const state of expectedStates) {
      await expect(this.stateDropdown.locator('option', { hasText: state })).toHaveCount(1);
    }
  }

  async getDropdownOptionLabels(): Promise<string[]> {
    return this.stateDropdown.locator('option').evaluateAll((options) =>
      options
        .map((option) => option.textContent?.trim() ?? '')
        .filter(Boolean),
    );
  }

  async verifyResultCardsVisible(): Promise<void> {
    await expect(this.resultCards).toHaveCount(4);
    await this.verifyResultCardVisible('Total Cases');
    await this.verifyResultCardVisible('Active Cases');
    await this.verifyResultCardVisible('Recovered');
    await this.verifyResultCardVisible('Deaths');
  }

  async verifyResultCardVisible(statName: CovidStat): Promise<void> {
    await expect(this.page.locator('p').filter({ hasText: statName })).toBeVisible();
  }

  async getResultCardText(statName: CovidStat): Promise<string> {
    return (await this.page.locator('p').filter({ hasText: statName }).innerText()).trim();
  }

  async verifyChartsVisible(): Promise<void> {
    await expect(this.pieChart).toBeVisible();
    await expect(this.lineChart).toBeVisible();
    await expect(this.pieChart.locator('.gtitle')).toHaveText('COVID-19 Distribution(Pie Chart)');
    await expect(this.lineChart.locator('.gtitle')).toHaveText('COVID-19 Cases : Line Chart Representation');
  }

  async verifyLineChartLegendItems(): Promise<void> {
    await expect(this.lineChart.locator('.legendtext')).toContainText([
      'Total Cases',
      'Recovered',
      'Deaths',
      'Active Cases',
    ]);
  }

  async clickLineChartLegendItem(itemName: CovidStat): Promise<void> {
    await this.lineChart.locator('.legend .traces').filter({ hasText: itemName }).click();
  }

  async doubleClickLineChartLegendItem(itemName: CovidStat): Promise<void> {
    await this.lineChart.locator('.legend .traces').filter({ hasText: itemName }).dblclick();
  }

  async clickLineChartToolbarOption(optionName: string): Promise<void> {
    await this.lineChart.hover();
    await this.lineChart.locator(`.modebar-btn[data-title="${optionName}"]`).click();
  }

  async zoomInLineChart(): Promise<void> {
    await this.clickLineChartToolbarOption('Zoom in');
  }

  async zoomOutLineChart(): Promise<void> {
    await this.clickLineChartToolbarOption('Zoom out');
  }

  async verifyMapMarkerVisible(): Promise<void> {    //map marker =location tag appears on map
    await expect(this.mapMarker).toBeVisible();
  }

  async zoomInMap(clicks = 1): Promise<void> {
    for (let index = 0; index < clicks; index += 1) {
      await this.mapZoomInButton.click();
    }
  }

  async zoomOutMap(clicks = 1): Promise<void> {
    for (let index = 0; index < clicks; index += 1) {
      await this.mapZoomOutButton.click();
    }
  }

  async getMapZoom(): Promise<number> {
    return this.map.evaluate((mapElement) => {
      const zoomPane = mapElement.querySelector('.leaflet-zoom-animated') as HTMLElement | null;
      const transform = zoomPane?.style.transform ?? '';
      const scaleMatch = transform.match(/scale\(([^)]+)\)/);

      if (!scaleMatch) {
        return 1;
      }

      return Number(scaleMatch[1]);
    });
  }

  async getMapMarkerBox(): Promise<{ x: number; y: number } | null> {
    return this.mapMarker.boundingBox();
  }

  async dragMap(deltaX = 260, deltaY = 160): Promise<void> {
    const box = await this.map.boundingBox();
    expect(box).not.toBeNull();

    const startX = box!.x + box!.width * 0.25;
    const startY = box!.y + box!.height * 0.35;
    await this.page.mouse.move(startX, startY);
    await this.page.mouse.down();
    await this.page.mouse.move(startX + deltaX, startY + deltaY, { steps: 15 });
    await this.page.mouse.up();
  }

  async wheelMap(deltaY: number): Promise<void> {
    await this.map.hover();
    await this.page.mouse.wheel(0, deltaY);
  }

  async openMarkerPopup(): Promise<Locator> {
    await expect(this.mapMarker).toBeVisible();
    await this.mapMarker.dispatchEvent('click');
    const popup = this.page.locator('.leaflet-popup-content').filter({ hasText: /\S/ }).last();
    await expect(popup).toBeVisible();
    return popup;
  }

  async getPopupText(): Promise<string> {
    return (await (await this.openMarkerPopup()).innerText()).trim();
  }

  async getAllResultCardTexts(): Promise<string[]> {
    return this.resultCards.evaluateAll((cards) => cards.map((card) => card.textContent?.trim() ?? ''));
  }

  async hoverLineChart(): Promise<void> {
    await this.lineChart.hover();
  }

  async hoverPieChart(): Promise<void> {
    await this.pieChart.hover();
  }

  async verifyPlotDownloadButtonVisible(chart: Locator = this.lineChart): Promise<void> {
    await chart.hover();
    await expect(chart.locator('.modebar-btn[data-title="Download plot as a png"]')).toBeVisible();
  }

  async hoverPlotDownloadButton(chart: Locator = this.lineChart): Promise<void> {
    await chart.hover();
    await chart.locator('.modebar-btn[data-title="Download plot as a png"]').hover();
  }

  async downloadPlot(chart: Locator = this.lineChart) {
    await chart.hover();
    const downloadPromise = this.page.waitForEvent('download');
    await chart.locator('.modebar-btn[data-title="Download plot as a png"]').click();
    return downloadPromise;
  }

  async verifyPlotlyLogoHidden(): Promise<void> {
    await expect(this.plotlyLogo).toHaveCount(0);
  }

  async verifyNoHorizontalOverflow(): Promise<void> {
    const hasHorizontalOverflow = await this.page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );

    expect(hasHorizontalOverflow).toBe(false);
  }
}
