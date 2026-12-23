import { expect, test } from '@playwright/test';

test.describe('email', () => {
  test('opens in its own tab from the landing page, already addressed', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: /Send an email/ }).click();
    await expect(page).toHaveURL(/\/contact$/);
    await expect(page.getByRole('navigation', { name: 'Open editors' })).toContainText('email.page.mz');
    await expect(page.getByRole('form', { name: 'Send an email' })).toContainText('murilo.dev@proton.me');
  });

  test('asks for what is missing before sending', async ({ page }) => {
    await page.goto('/contact');
    await page.getByRole('textbox', { name: 'Your name' }).fill('Ada');
    await page.getByRole('button', { name: 'Send email' }).click();
    await expect(page.getByRole('textbox', { name: 'Your email' })).toBeFocused();
    await expect(page.getByText('Please add your email, so I can reply.')).toBeVisible();
  });

  test('keeps the draft while visiting other tabs', async ({ page }) => {
    await page.goto('/contact');
    await page.getByRole('textbox', { name: 'Message' }).fill('Hello\nfrom another tab');
    await page.getByRole('navigation', { name: 'Pages' }).getByRole('link', { name: 'Projects' }).click();
    await expect(page).toHaveURL(/\/projects$/);
    await page.getByRole('navigation', { name: 'Open editors' }).getByRole('link', { name: 'email.page.mz' }).click();
    await expect(page.getByRole('textbox', { name: 'Message' })).toHaveValue('Hello\nfrom another tab');
  });
});
