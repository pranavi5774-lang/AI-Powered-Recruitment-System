import { expect, test } from '@playwright/test';

test('public landing page loads and offers sign-in and registration', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('navigation', { name: 'Main navigation' })).toBeVisible();
  await expect(page.getByRole('heading', {
    level: 1,
    name: /AI-Powered Recruitment/,
  })).toBeVisible();
  await expect(page.getByText('Employee suite')).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Log in' }).first()).toHaveAttribute('href', '#/login');
  await expect(page.getByRole('link', { name: /get started/i }).first()).toHaveAttribute('href', '#/register');
});