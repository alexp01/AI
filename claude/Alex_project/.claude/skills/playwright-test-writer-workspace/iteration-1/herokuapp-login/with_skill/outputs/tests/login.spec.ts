import { test, expect } from '@playwright/test';

// Demo credentials are published on the login page itself; override via env vars if needed.
const USERNAME = process.env.LOGIN_USERNAME ?? 'tomsmith';
const PASSWORD = process.env.LOGIN_PASSWORD ?? 'SuperSecretPassword!';

test.describe('Login page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
    await expect(page.getByRole('heading', { name: 'Login Page' })).toBeVisible();
  });

  test('logs in with valid credentials and lands on the secure area', async ({ page }) => {
    await test.step('submit valid username and password', async () => {
      await page.getByLabel('Username').fill(USERNAME);
      await page.getByLabel('Password').fill(PASSWORD);
      await page.getByRole('button', { name: /login/i }).click();
    });

    await test.step('secure area is shown with a success message', async () => {
      await expect(page).toHaveURL(/\/secure$/);
      await expect(page.getByRole('region', { name: 'Messages' })).toContainText(
        'You logged into a secure area!',
      );
      await expect(page.getByRole('heading', { name: 'Secure Area', level: 2 })).toBeVisible();
      await expect(page.getByText(`Logged in as ${USERNAME}`)).toBeVisible();
      await expect(page.getByRole('link', { name: 'Logout' })).toBeVisible();
    });
  });

  test('shows an error for a wrong password', async ({ page }) => {
    await test.step('submit valid username with a wrong password', async () => {
      await page.getByLabel('Username').fill(USERNAME);
      await page.getByLabel('Password').fill('definitely-wrong-password');
      await page.getByRole('button', { name: /login/i }).click();
    });

    await test.step('stays on login page with an invalid-password error', async () => {
      await expect(page.getByRole('region', { name: 'Messages' })).toContainText(
        'Your password is invalid!',
      );
      await expect(page).toHaveURL(/\/login$/);
      await expect(page.getByRole('heading', { name: 'Login Page' })).toBeVisible();
      await expect(page.getByRole('link', { name: 'Logout' })).toHaveCount(0);
    });
  });
});
