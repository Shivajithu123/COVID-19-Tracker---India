import { expect, type Locator, type Page } from '@playwright/test';

export function extractNumber(text: string): string {
  return text.replace(/[^\d]/g, '');
}

export async function expectUsableCssValue(locator: Locator, property: string): Promise<string> {
  const value = await locator.evaluate((element, cssProperty) => {
    return window.getComputedStyle(element).getPropertyValue(cssProperty as string);
  }, property);

  expect(value.trim(), `${property} should be available`).not.toBe('');
  return value;
}

export async function getFontFamilies(page: Page): Promise<string[]> {
  return page.locator('body *:visible').evaluateAll((elements) => {
    return Array.from(
      new Set(
        elements
          .filter((element) => (element.textContent ?? '').trim().length > 0)
          .map((element) => window.getComputedStyle(element).fontFamily),
      ),
    );
  });
}

export async function clickVisibleToolbarButtons(chart: Locator): Promise<void> {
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
}
