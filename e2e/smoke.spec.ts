import { test, expect } from '@playwright/test';
import { execSync } from 'child_process';

// ── Build Verification ──────────────────────────────────────────────

test.describe('Build verification', () => {
  test('next build completes without errors', () => {
    test.setTimeout(180_000);
    const result = execSync('npm run build', {
      cwd: process.cwd(),
      timeout: 170_000,
      encoding: 'utf-8',
      stdio: 'pipe',
    });
    expect(result).toBeDefined();
  });
});

// ── Unauthenticated Page Loading ────────────────────────────────────

test.describe('Unauthenticated page loading', () => {
  const routes = [
    '/',
    '/for-you',
    '/search',
    '/report',
    '/listen-together',
    '/playlist/test-id',
    '/artist/test-id',
    '/album/test-id',
  ];

  for (const route of routes) {
    test(`${route} loads and shows LandingScreen`, async ({ page }) => {
      const consoleErrors: string[] = [];
      page.on('console', (msg) => {
        if (msg.type() === 'error') consoleErrors.push(msg.text());
      });

      const response = await page.goto(route);
      expect(response?.status()).toBe(200);

      await expect(page.locator('text=Moodify').first()).toBeVisible({ timeout: 15_000 });
      await expect(page.locator('button:has-text("시작하기")')).toBeVisible({ timeout: 10_000 });

      // Filter known noise (NextAuth session fetch, etc.)
      const criticalErrors = consoleErrors.filter(
        (e) =>
          !e.includes('next-auth') &&
          !e.includes('session') &&
          !e.includes('api/auth') &&
          !e.includes('Failed to fetch') &&
          !e.includes('net::ERR') &&
          !e.includes('favicon')
      );
      expect(criticalErrors).toHaveLength(0);
    });
  }
});

// ── /stats Route ────────────────────────────────────────────────────

test.describe('/stats route', () => {
  test('/stats loads without errors (shows LandingScreen when unauthenticated)', async ({ page }) => {
    const response = await page.goto('/stats');
    expect(response?.status()).toBe(200);
    // When unauthenticated, layout.tsx renders LandingScreen before
    // stats/page.tsx redirect() can execute
    await expect(page.locator('text=Moodify').first()).toBeVisible({ timeout: 15_000 });
  });
});

// ── PWA Offline Fallback ────────────────────────────────────────────

test.describe('PWA offline fallback', () => {
  test('/offline.html is a static, session-free fallback', async ({ request }) => {
    const response = await request.get('/offline.html');
    expect(response.status()).toBe(200);
    const html = await response.text();
    expect(html).toContain('오프라인이야');
    // 레이아웃/세션에 의존하지 않아야 한다 (Next 청크, 세션 데이터 없음)
    expect(html).not.toContain('/_next/');
    expect(html).not.toContain('accessToken');
  });
});

// ── DOM Structure ───────────────────────────────────────────────────

test.describe('DOM structure', () => {
  test('page title contains Moodify', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/Moodify/);
  });

  test('html lang is ko', async ({ page }) => {
    await page.goto('/');
    const lang = await page.locator('html').getAttribute('lang');
    expect(lang).toBe('ko');
  });

  test('no unhandled page errors on load', async ({ page }) => {
    const errors: Error[] = [];
    page.on('pageerror', (err) => errors.push(err));

    await page.goto('/');
    await page.waitForLoadState('networkidle');

    expect(errors).toHaveLength(0);
  });
});
