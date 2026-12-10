import { test, expect } from '@playwright/test';

test('万悦会与站外运营章节', async ({ page }, info) => {
  await page.goto('/', {waitUntil:'domcontentloaded'});
  const section = page.locator('#offstation');
  async function capture(name, compare = true) {
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(500);
    const shot = await page.screenshot({path: info.outputPath(name + '.png'), animations:'disabled'});
    if (compare) expect.soft(shot).toMatchSnapshot(name + '.png');
    expect(await page.evaluate(() => document.documentElement.scrollWidth-innerWidth)).toBeLessThanOrEqual(1);
  }
  async function align(el) {
    await el.evaluate(el => el.scrollIntoView({block:'start',behavior:'instant'}));
    await expect(el.locator('.fold-text-piece').last()).toHaveCSS('opacity','1');
    await el.locator('img').evaluateAll(async imgs => {
      await Promise.all(imgs.filter(i => i.getBoundingClientRect().top < innerHeight && i.getBoundingClientRect().bottom > 0).map(i => i.decode()));
    });
    await el.evaluate(el => el.scrollIntoView({block:'start',behavior:'instant'}));
  }
  await align(page.locator('#in-app'));
  await capture('in-app');
  await align(section);
  await capture('offstation-rail');
  await section.getByRole('button',{name:'网格浏览'}).click();
  await align(section);
  await capture('offstation-grid');
  const entry = section.locator('.poster-names').getByRole('button', {name:/万悦会/});
  if (info.project.use.hasTouch) {
    await entry.tap();
    await entry.tap();
  } else {
    await entry.focus();
    await entry.press('Enter');
  }
  const reader = page.getByLabel('万悦会设计案例');
  await expect(reader).toBeVisible();
  await reader.locator('.wanda-hero img').evaluate(img => img.decode());
  await capture('wanda-intro', false);
  await reader.focus();
  await page.keyboard.press('PageDown');
  await expect.poll(() => reader.evaluate(el => el.scrollTop)).toBeGreaterThan(0);
  const title = reader.locator('#project-stage-title span');
  expect(new Set(await title.evaluateAll(words => words.map(word => word.offsetTop))).size).toBe(1);
  for (const [selector, name] of [
    ['.wanda-placements', 'wanda-placements'],
    ['.wanda-mobile-scenes figure:last-child', 'wanda-benefits-entry'],
    ['.wanda-hotel-scenes', 'wanda-hotel-placements'],
  ]) {
    const area = reader.locator(selector);
    await area.evaluate(el => el.scrollIntoView({block:'start'}));
    await area.locator('img').evaluateAll(images => Promise.all(images.map(img => {
      img.loading = 'eager';
      return img.decode();
    })));
    await capture(name, false);
  }
  await reader.locator('.wanda-landing').evaluate(el => el.scrollIntoView({block:'start'}));
  await capture('wanda-landing', false);
  await reader.locator('.wanda-landing img').evaluate(el => el.scrollIntoView({block:'center'}));
  await capture('wanda-membership', false);
  await reader.locator('.wanda-online').evaluate(el => el.scrollIntoView({block:'center'}));
  await capture('wanda-online', false);
  await reader.evaluate(el => el.scrollTop = el.scrollHeight);
  await capture('wanda-screens', false);
  expect(await reader.evaluate(el => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
  await reader.getByRole('button',{name:'下一个项目 →'}).click();
  await expect(reader).toHaveCount(0);
  await page.keyboard.press('ArrowLeft');
  await expect(reader).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(entry).toBeFocused();
});
test('万悦会封面及正常动效', async ({page}, info) => {
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.goto('/',{waitUntil:'domcontentloaded'});
  const section = page.locator('#offstation');
  const previous = section.getByRole('button',{name:'上一个品牌站外运营项目'});
  if (info.project.use.hasTouch) await previous.tap();
  else await previous.click();
  const cover = section.getByRole('button',{name:/^万悦会/});
  await expect(cover).toHaveAttribute('aria-expanded','true');
  await section.evaluate(el => el.scrollIntoView({behavior:'instant',block:'start'}));
  await cover.locator('img').evaluate(img => img.decode());
  await page.waitForTimeout(1000);
  await page.screenshot({path:info.outputPath('wanda-cover.png')});
  if (info.project.use.hasTouch) await cover.tap();
  else await cover.press('Enter');
  const reader = page.getByLabel('万悦会设计案例');
  await expect(reader).toBeVisible();
  await page.waitForTimeout(1000);
  await reader.hover();
  await page.mouse.wheel(0,650);
  await expect.poll(() => reader.evaluate(el => el.scrollTop)).toBeGreaterThan(100);
  await page.getByRole('button',{name:/关闭/}).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(cover).toBeFocused();
});
