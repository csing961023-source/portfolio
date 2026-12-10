import { expect, test } from '@playwright/test';

async function capture(page, section, name, info) {
  await section.evaluate(el => el.scrollIntoView({block: 'start', behavior: 'instant'}));
  await expect(section).toBeInViewport();
  await page.evaluate(() => document.fonts.ready);
  // Decode artwork in the visible part of the rail, including partially exposed panels.
  await section.locator('img').evaluateAll(async images => {
    const visible = images.filter(img => {
      const r = img.getBoundingClientRect();
      return r.width && r.height && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;
    });
    await Promise.all(visible.map(img => img.decode()));
  });
  await expect(section.locator('.fold-text-piece').last()).toHaveCSS('opacity', '1');
  await section.evaluate(el => el.scrollIntoView({block: 'start', behavior: 'instant'}));
  const image = await page.screenshot({path: info.outputPath(name + '.png'), animations: 'disabled'});
  expect.soft(image).toMatchSnapshot(name + '.png');
  expect.soft(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
}

test('作品章节浏览与模式切换', async ({page}, info) => {
  const response = await page.goto('/', {waitUntil: 'domcontentloaded'});
  expect(response.ok()).toBeTruthy();
  const posters = page.locator('#poster-design');
  const grid = posters.getByRole('button', {name: '网格浏览'});
  await expect(grid).toBeVisible();
  await capture(page, posters, 'posters-rail', info);
  await grid.click();
  await expect(grid).toHaveAttribute('aria-pressed', 'true');
  await expect(posters.locator('.poster-collection').first()).toBeVisible();
  await capture(page, posters, 'posters-grid', info);
  const adjacent = page.locator('#in-app');
  await expect(adjacent.getByRole('button', {name: '交互浏览'})).toHaveAttribute('aria-pressed', 'true');
  await capture(page, adjacent, 'in-app', info);
});


test('目录滚动后落在可聚焦的海报章节', async ({page}) => {
  await page.emulateMedia({reducedMotion: 'no-preference'});
  await page.goto('/', {waitUntil: 'domcontentloaded'});
  const footer = page.locator('.closing-base a');
  await expect(footer).toBeAttached();
  await page.keyboard.press('End');
  await footer.scrollIntoViewIfNeeded();
  const link = page.locator('#hover-reveal-root a[href="#poster-design"]');
  await expect(link).toBeAttached();
  await link.scrollIntoViewIfNeeded();
  await link.focus();
  await link.press('Enter');
  const target = page.locator('#poster-design');
  await expect(target).toBeFocused({timeout: 20_000});
  await expect(target).toBeInViewport();
  expect(Math.abs(await target.evaluate(el => el.getBoundingClientRect().top))).toBeLessThanOrEqual(2);
});

