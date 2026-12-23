import { expect, test } from '@playwright/test';

test.describe('navigation', () => {
  test('prerendered pages have real content before JavaScript runs', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto('/about');
    await expect(page.locator('text=export class AboutMe')).toBeVisible();
    await expect(page).toHaveTitle('About · Murilo Rosa');
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', 'About · Murilo Rosa');
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /og-image\.png$/);
    await context.close();
  });

  test('activity bar opens pages and tabs follow', async ({ page, isMobile }) => {
    test.skip(isMobile, 'Activity bar is a bottom bar on phones; covered by the mobile test.');
    await page.goto('/');
    await page.getByRole('navigation', { name: 'Pages' }).getByRole('link', { name: 'Projects' }).click();
    await expect(page).toHaveURL(/\/projects$/);
    await expect(page.getByRole('navigation', { name: 'Open editors' })).toContainText('projects.page.mz');
  });

  test('a technology chip on Projects opens its chart, and the chart links back', async ({ page }) => {
    await page.goto('/projects');
    await page
      .getByRole('link', { name: /Angular: years of experience/ })
      .first()
      .click();
    await expect(page).toHaveURL(/\/technologies\/angular$/);
    await expect(page.getByRole('heading', { name: /experience\.chart\.mz/ })).toBeVisible();

    await page.getByRole('list').getByRole('link', { name: 'Portfolio IDE', exact: true }).click();
    await expect(page).toHaveURL(/\/projects#project-ide-portfolio$/);
  });

  test('unknown technologies are a 404, not an empty chart', async ({ page }) => {
    await page.goto('/technologies/cobol');
    await expect(page.getByText('ENOENT', { exact: true })).toBeVisible();
  });
});
