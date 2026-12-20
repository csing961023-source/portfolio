import { expect, test } from '@playwright/test';

test('反复切换海报版式后保留首页的 WebGL 场景', async ({ page }) => {
  await page.addInitScript(() => {
    window.lostScenes = [];
    document.addEventListener('webglcontextlost', event => {
      // The galleries deliberately release canvases removed from the document.
      if (event.target.isConnected) window.lostScenes.push(event.target.className);
    }, true);
  });
  await page.goto('./', { waitUntil: 'domcontentloaded' });
  const posters = page.locator('#poster-design');
  await expect(posters.locator('.ag-panel').first()).toBeAttached();
  await expect(posters.locator('.ag-panel img[src]')).toHaveCount(0);
  await page.locator('#personal-introduction').evaluate(el => el.scrollIntoView({ behavior: 'instant' }));
  await expect(page.locator('#personal-introduction .scroll-expand__media')).toBeVisible();
  await expect(page.locator('#personal-introduction canvas')).toHaveCount(0);
  const scenes = page.locator('canvas.webgl');
  await expect(scenes).toHaveCount(1);

  await posters.getByRole('button', { name: '网格浏览' }).click();
  const project = posters.locator('.poster-names').getByRole('button', { name: '其余海报' });
  await project.click();
  const compare = page.locator('.others__compare');
  for (let i = 0; i < 3; i++) {
    await expect(page.locator('.others__ring .is-front [data-gl]')).toBeAttached();
    await compare.click();
    await expect(page.locator('.others__size')).toHaveCount(4);
    await compare.click();
  }
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('.others__toolbar span')).toHaveText(/^02/);
  await page.keyboard.press('Escape');
  await expect(compare).not.toBeAttached();
  await page.locator('#portfolio-top').evaluate(el => el.scrollIntoView({ behavior: 'instant' }));
  await expect(scenes).toHaveCount(1);
  expect(await page.evaluate(() => window.lostScenes)).toEqual([]);
});
