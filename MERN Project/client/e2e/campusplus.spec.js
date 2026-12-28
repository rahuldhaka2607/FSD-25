import { expect, test } from '@playwright/test';

test.describe('CampusPlus End-to-End Flows', () => {
  test('landing page renders cleanly and toggles dark mode', async ({ page }) => {
    await page.goto('/');
    await expect(
      page.getByRole('heading', { name: /your campus, beautifully connected/i })
    ).toBeVisible();

    const themeBtn = page.getByRole('button', { name: /theme is/i }).first();
    await themeBtn.click();
    await themeBtn.click();
    await expect(page.locator('html')).toHaveClass(/dark/);
  });

  test('student demo login loads dashboard, attendance calculator, and timetable', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: /explore as student/i }).click();

    await expect(page).toHaveURL(/\/dashboard/);
    await expect(page.getByText(/overall attendance/i).first()).toBeVisible();

    await page.getByRole('link', { name: /^attendance$/i }).click();
    await expect(page).toHaveURL(/\/attendance/);
    await expect(page.getByText(/attendance target calculator/i)).toBeVisible();

    await page.getByRole('link', { name: /^timetable$/i }).click();
    await expect(page).toHaveURL(/\/timetable/);
    await expect(page.getByText(/asia\/kolkata/i)).toBeVisible();
  });

  test('faculty and admin demo portals load authorized views', async ({ page }) => {
    await page.goto('/login');
    await page.getByRole('button', { name: /faculty demo/i }).click();
    await expect(page).toHaveURL(/\/faculty/);
    await expect(page.getByText(/assigned subjects/i)).toBeVisible();

    await page.getByRole('button', { name: /sign out/i }).click();
    await expect(page).toHaveURL(/\/login/);

    await page.getByRole('button', { name: /admin demo/i }).click();
    await expect(page).toHaveURL(/\/admin/);
    await expect(page.getByRole('heading', { level: 1, name: /admin control panel/i })).toBeVisible();
  });
});
