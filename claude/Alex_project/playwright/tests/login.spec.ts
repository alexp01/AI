import { test, expect, type Page } from '@playwright/test';

// Public demo credentials of the W3Schools practice page; override with env vars if needed.
const USERNAME = process.env.LOGIN_USERNAME ?? 'student';
const PASSWORD = process.env.LOGIN_PASSWORD ?? 'w3schools';

const LOGIN_PATH = '/playwright/practice/login.html';

async function logIn(page: Page, username: string, password: string) {
  await page.getByRole('textbox', { name: 'Username' }).fill(username);
  await page.getByRole('textbox', { name: 'Password' }).fill(password);
  await page.getByRole('button', { name: 'Log in' }).click();
}

// The page answers ~0.6 s after submit; web-first assertions wait for it.
async function expectLoginRejected(page: Page) {
  await expect(page.getByRole('alert')).toHaveText('Wrong username or password.');
  await expect(page).toHaveURL(new RegExp(`${LOGIN_PATH}$`));
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Log in');
  await expect(page.getByTestId('welcome')).toBeHidden();
  await expect(page.getByRole('button', { name: 'Log out' })).toBeHidden();
}

test.describe('Login page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(LOGIN_PATH);
    await expect(page.getByRole('heading', { name: 'Log in', level: 1 })).toBeVisible();
  });

  test('shows a warning when the username is wrong', async ({ page }) => {
    await test.step('log in with a wrong username and the right password', async () => {
      await logIn(page, 'not-a-student', PASSWORD);
    });
    await test.step('warning is shown and the user stays logged out', async () => {
      await expectLoginRejected(page);
    });
  });

  test('shows a warning when the password is wrong', async ({ page }) => {
    await test.step('log in with the right username and a wrong password', async () => {
      await logIn(page, USERNAME, 'wrong-password');
    });
    await test.step('warning is shown and the user stays logged out', async () => {
      await expectLoginRejected(page);
    });
  });

  test('logs in when username and password are correct', async ({ page }) => {
    await test.step('log in with valid credentials', async () => {
      await logIn(page, USERNAME, PASSWORD);
    });
    await test.step('account view replaces the login form', async () => {
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('My account');
      await expect(page.getByTestId('welcome')).toHaveText(`Welcome, ${USERNAME}!`);
      await expect(page.getByRole('button', { name: 'Log out' })).toBeVisible();
      await expect(page.getByRole('link', { name: 'Go to the shop' })).toBeVisible();
      await expect(page.getByRole('textbox', { name: 'Username' })).toBeHidden();
      await expect(page.getByRole('alert')).toBeHidden();
    });
  });
});
