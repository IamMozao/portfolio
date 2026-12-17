import { expect, test } from '@playwright/test';

test.describe('terminal', () => {
  test.beforeEach(async ({ page, isMobile }) => {
    await page.goto('/');
    if (isMobile) {
      await page.getByRole('button', { name: /Focus terminal/ }).click();
    }
    await expect(page.getByRole('textbox', { name: 'Terminal command' })).toBeVisible();
  });

  test('runs commands and navigates', async ({ page }) => {
    const input = page.getByRole('textbox', { name: 'Terminal command' });
    await input.fill('open about');
    await input.press('Enter');
    await expect(page).toHaveURL(/\/about$/);
  });

  test('tab completes and keeps history', async ({ page }) => {
    const input = page.getByRole('textbox', { name: 'Terminal command' });
    await input.fill('neof');
    await input.press('Tab');
    await expect(input).toHaveValue('neofetch ');
    await input.press('Enter');
    await expect(page.getByRole('log')).toContainText('Kernel:');
    await input.press('ArrowUp');
    await expect(input).toHaveValue('neofetch');
  });

  test('techs prints a clickable bar chart', async ({ page }) => {
    const input = page.getByRole('textbox', { name: 'Terminal command' });
    await input.fill('techs');
    await input.press('Enter');
    await page
      .getByRole('log')
      .getByRole('link', { name: /^Angular \d/ })
      .click();
    await expect(page).toHaveURL(/\/technologies\/angular$/);
  });

  test('theme command switches the theme', async ({ page }) => {
    const input = page.getByRole('textbox', { name: 'Terminal command' });
    await input.fill('theme light');
    await input.press('Enter');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  });
});

test('command palette finds anything', async ({ page, isMobile }) => {
  await page.goto('/');
  if (isMobile) {
    await page.getByRole('button', { name: /Show command palette/ }).click();
  } else {
    const apple = await page.evaluate(() => /mac|iphone|ipad/i.test(navigator.userAgent));
    await page.keyboard.press(apple ? 'Meta+k' : 'Control+k');
  }
  const search = page.getByRole('combobox');
  await search.fill('rxjs');
  await search.press('Enter');
  await expect(page).toHaveURL(/\/technologies\/rxjs$/);
});
