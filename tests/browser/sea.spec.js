import {test,expect} from '@playwright/test';

test('sea gates open both ways and the map tracks the crossing',async({page})=>{
  test.setTimeout(62000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto('/#hall');
  await expect(page.locator('.is-visible .world')).toBeVisible();
  test.skip(!await page.locator('.keep').count(),'Illustrated mode without WebGL');
  await page.locator('#go-sea').click();
  await expect(page.locator('#scene-location')).toHaveText('The Sea Court',{timeout:20000});
  await expect(page).toHaveURL(/#sea$/);
  await page.locator('#sound').click();
  await expect(page.locator('#sound')).toHaveAttribute('aria-pressed','true');
  await page.locator('#map-control').click();
  await expect(page.locator('#plan-sea')).toHaveAttribute('aria-current','location');
  await expect(page.locator('.plan-room[aria-current]')).toHaveCount(0);
  await page.locator('#close-map').click();
  await page.locator('#return-hall').click();
  await expect(page.locator('#scene-location')).toHaveText('The Hall',{timeout:22000});
  await expect(page).toHaveURL(/#hall$/);
  await expect(page.locator('#sea-clock')).toBeHidden();
  expect(errors).toEqual([]);
});

test('local sky, JiJi constellation, glowing fish and time previews',async({page})=>{
  test.setTimeout(48000);
  await page.goto('/');
  await page.locator('#shore-link').click();
  await expect(page.locator('.is-visible[data-scene=hall]')).toBeVisible({timeout:14000});
  test.skip(!!await page.locator('#sea-still[open]').count(),'Illustrated mode without WebGL');
  const clock=page.locator('#sea-clock');
  await expect(clock).toHaveAttribute('data-mode','live');
  await expect(page.locator('.is-leaving')).toHaveCount(0);
  const {width,height}=page.viewportSize();
  await page.mouse.click(width*.53,height*.317);
  await expect(page.locator('#scene-announcement')).toContainText('constellation');
  await page.mouse.click(width*.50,height*.606);
  await expect(page.locator('#scene-announcement')).toContainText('shoal');
  await page.keyboard.press('t');
  await expect(clock).toHaveAttribute('data-mode','sunset');
  for(const mode of ['night','sunrise','day','live']){
    await clock.click();
    await expect(clock).toHaveAttribute('data-mode',mode);
  }
});

test('local sky stays available with reduced motion',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/#sea');
  await expect(page.locator('#sea-still')).toBeVisible();
  await expect(page.locator('.keep')).toHaveCount(0);
  await page.locator('#still-clock').click();
  await expect(page.locator('#still-image')).toHaveAttribute('src',/sea-sunset\.webp$/);
  await expect.poll(()=>page.locator('#still-image').evaluate(el=>el.naturalWidth)).toBeGreaterThan(0);
  await page.locator('#sea-still button[type=submit]').click();
  await expect(page).toHaveURL(/#hall$/);
  await expect(page.locator('#sea-still')).toBeHidden();
  await page.locator('#go-sea').click();
  await expect(page.locator('#sea-still')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page).toHaveURL(/#hall$/);
});
