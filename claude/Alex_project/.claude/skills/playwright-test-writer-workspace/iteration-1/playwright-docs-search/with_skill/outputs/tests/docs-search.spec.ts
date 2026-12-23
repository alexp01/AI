import { test, expect } from '@playwright/test';

test.describe('Docs search', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('searching "locators" and picking the Locators result opens the Locators docs page', async ({ page }) => {
    const searchBox = page.getByRole('searchbox', { name: 'Search' });

    await test.step('open the site search', async () => {
      // Accessible name includes the platform shortcut ("Search (Meta+k)" / "Search (Ctrl+k)"), so match the prefix.
      await page.getByRole('navigation', { name: 'Main' }).getByRole('button', { name: /^Search/ }).click();
      await expect(searchBox).toBeVisible();
      await expect(searchBox).toBeFocused();
    });

    const locatorsResult = page
      .getByRole('option')
      .getByRole('link', { name: 'Locators', exact: true });

    await test.step('type "locators"', async () => {
      await searchBox.fill('locators');
      await expect(locatorsResult).toBeVisible();
    });

    await test.step('pick the Locators result', async () => {
      await locatorsResult.click();
    });

    await test.step('lands on the Locators docs page', async () => {
      await expect(page).toHaveURL(/\/docs\/locators\/?$/);
      await expect(page).toHaveTitle(/^Locators \| Playwright/);
      await expect(page.getByRole('main').getByRole('heading', { level: 1, name: 'Locators' })).toBeVisible();
      await expect(searchBox).toBeHidden();
    });
  });
});
