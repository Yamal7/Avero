import { expect, test } from '@playwright/test';
import { mkdirSync } from 'node:fs';

const routes = (process.env.UI_ROUTES || '/ui-preview').split(',').map((route) => route.trim()).filter(Boolean);
if (!routes.includes('/ui-preview')) routes.unshift('/ui-preview');

test.beforeAll(() => {
  mkdirSync('output/ui-shots', { recursive: true });
});

for (const route of routes) {
  for (const theme of ['light', 'dark']) {
    test(`${route} ${theme}`, async ({ browser }) => {
      const context = await browser.newContext();
      await context.addInitScript((value) => localStorage.setItem('hvac-theme', value), theme);
      const page = await context.newPage();
      const response = await page.goto(route, { waitUntil: 'domcontentloaded' });
      const slug = (route === '/' ? 'home' : route.replace(/\//g, '_')) + `-${theme}`;
      await page.screenshot({ path: `output/ui-shots/${slug}.png`, fullPage: true });
      if (route === '/ui-preview') {
        expect(response?.ok(), 'podgląd ma odpowiedzieć 200').toBeTruthy();
        await expect(page.getByRole('heading', { name: 'Podgląd interfejsu' })).toBeVisible();
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      }
      await context.close();
    });
  }
}
