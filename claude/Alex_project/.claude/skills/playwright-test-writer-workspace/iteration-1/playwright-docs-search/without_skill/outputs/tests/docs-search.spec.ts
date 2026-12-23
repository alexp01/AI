import { test, expect } from '@playwright/test';

test('search for "locators" and open the Locators docs page', async ({ page }) => {
  await page.goto('/');

  // Open the site search (DocSearch modal)
  await page.getByRole('button', { name: /search/i }).click();
  const searchBox = page.getByRole('searchbox', { name: /search/i });
  await expect(searchBox).toBeVisible();

  // Type the query
  await searchBox.fill('locators');

  // Pick the top-level "Locators" result (exact match, not "Filtering Locators" etc.)
  const locatorsResult = page.getByRole('option', { name: 'Locators', exact: true });
  await expect(locatorsResult).toBeVisible();
  await locatorsResult.click();

  // Verify we landed on the Locators docs page
  await expect(page).toHaveURL(/\/docs\/locators\/?$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Locators' })).toBeVisible();
  await expect(page).toHaveTitle(/Locators/);
});
