import { test, expect } from '@playwright/test';

const VALID_USERNAME = 'tomsmith';
const VALID_PASSWORD = 'SuperSecretPassword!';

test.describe('Login page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
    await expect(page.getByRole('heading', { name: 'Login Page', exact: true })).toBeVisible();
  });

  test('successful login with valid credentials', async ({ page }) => {
    await page.getByLabel('Username').fill(VALID_USERNAME);
    await page.getByLabel('Password').fill(VALID_PASSWORD);
    await page.getByRole('button', { name: 'Login' }).click();

    await expect(page).toHaveURL(/\/secure$/);
    await expect(page.locator('#flash')).toContainText('You logged into a secure area!');
    await expect(page.getByRole('heading', { name: 'Secure Area', exact: true })).toBeVisible();
    await expect(page.getByText('Logged in as tomsmith')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Logout' })).toBeVisible();
  });

  test('shows an error for a wrong password', async ({ page }) => {
    await page.getByLabel('Username').fill(VALID_USERNAME);
    await page.getByLabel('Password').fill('WrongPassword123');
    await page.getByRole('button', { name: 'Login' }).click();

    await expect(page).toHaveURL(/\/login$/);
    await expect(page.locator('#flash')).toContainText('Your password is invalid!');
    await expect(page.getByRole('heading', { name: 'Login Page', exact: true })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Logout' })).toHaveCount(0);
  });
});
