import { test, expect } from '@playwright/test';

const portrait = { width: 402, height: 714 };
const landscape = { width: 750, height: 402 };

test.skip(({ hasTouch, viewport }) => !hasTouch || viewport.width > 520, '仅检查手机视口');
test.use({ isMobile: true });

test.beforeEach(async ({ page }) => {
  await page.setViewportSize(portrait);
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('#poster-design .ag-panel');
  await page.evaluate(() => document.fonts.ready);
});

test('旋转前后保留当前海报，详情关闭后回到原画廊', async ({ page }) => {
  const posters = page.locator('#poster-design');
  await posters.evaluate(el => el.scrollIntoView({ behavior: 'instant' }));
  const next = posters.getByRole('button', { name: '下一个海报项目' });
  for (let i = 0; i < 3; i++) await next.tap();
  const spring = posters.getByRole('button', { name: /春日出行/ });
  await expect(spring).toBeInViewport({ ratio: .99 });
  await spring.tap();
  const folder = page.locator('.folder-float__trigger');
  await expect(folder).toBeVisible();
  expect((await folder.boundingBox()).width).toBeLessThanOrEqual(100);
  await folder.tap();
  await expect(folder).toHaveAttribute('aria-expanded', 'true');
  await page.setViewportSize(landscape);
  await expect(page.locator('.project-stage__viewer')).toBeInViewport({ ratio: .99 });
  await folder.tap();
  await expect(folder).toHaveAttribute('aria-expanded', 'false');
  await page.getByRole('button', { name: '关闭项目' }).tap();
  await expect(spring).toHaveAttribute('aria-expanded', 'true');
  for (const viewport of [landscape, portrait, landscape]) {
    await page.setViewportSize(viewport);
    await expect(spring).toBeInViewport({ ratio: .99 });
    await expect(next).toBeInViewport({ ratio: .99 });
    if (viewport === landscape) {
      const rail = posters.locator('.poster-browser__rail');
      expect((await rail.boundingBox()).width).toBeGreaterThan(landscape.width * .8);
      await expect.poll(async () => {
        const { width, height } = await spring.boundingBox();
        return width / height;
      }).toBeCloseTo(.75, 2);
    }
  }
});

test('横屏活动导航保持单行且可切换', async ({ page }) => {
  await page.locator('#offstation .ag-panel--active').tap();
  const picker = page.getByRole('group', { name: '切换活动' });
  await expect(picker).toBeVisible();
  for (const viewport of [landscape, { width: 568, height: 320 }, { width: 874, height: 402 }]) {
    await page.setViewportSize(viewport);
    await expect.poll(async () => (await picker.boundingBox()).height).toBeLessThanOrEqual(64);
    await expect(picker.getByRole('button')).toHaveCount(4);
    const campaign = picker.getByRole('button', { name: '新春特惠租车' });
    await campaign.tap();
    await expect(campaign).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('.channel-main')).toBeInViewport();
    await picker.getByRole('button').first().tap();
    await expect(campaign).toHaveAttribute('aria-pressed', 'false');
  }
});
