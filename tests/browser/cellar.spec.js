import {test,expect} from '@playwright/test';

for(const reduced of [false,true])test('crescent, moonwell and return to the hall'+(reduced?' with motion off':''),async({page,isMobile},info)=>{
  test.setTimeout(120000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const tap=async el=>isMobile?el.tap():el.click();
  const shot=async name=>{if(process.env.CELLAR_VIEW)await page.screenshot({path:'.preview/'+info.project.name+'-'+name+(reduced?'-still':'')+'.jpg',quality:90,scale:'css'})};
  if(reduced)await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/#hall');
  const seal=page.locator('.is-visible .moon-seal');
  await expect(seal).toBeInViewport({ratio:.85});
  await expect(page.locator('#map-dialog')).not.toContainText('Cellar');
  await page.waitForTimeout(900);await shot('seal');
  await tap(seal);
  await expect(page).toHaveURL(/#cellar$/);
  await expect(page.locator('#scene-location')).toHaveText('The Tide Cellar');
  const orb=page.locator('.is-visible [data-target=moonwell]');
  await expect(orb).toBeVisible();
  await expect(page.locator('#return-hall')).toBeVisible();
  await expect(page.locator('#go-sea')).toBeHidden();
  if(!reduced){
    await expect(page.locator('.keep')).toHaveCount(1);
    await expect(page.locator('.is-visible .pet-jiji')).toBeVisible();
    await expect.poll(async()=> (await orb.boundingBox())?.width,{timeout:32500}).toBeGreaterThan(isMobile?54:70);
    await page.waitForTimeout(900);
  }
  await shot('well');
  await tap(orb);
  await expect(orb).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('#scene-announcement')).toContainText('Manta rays');
  await page.waitForTimeout(1100);await shot('glow');
  await page.keyboard.press('e');
  await expect(orb).toHaveAttribute('aria-pressed','false');
  await tap(page.locator('#return-hall'));
  await expect(page).toHaveURL(/#hall$/);
  await expect(seal).toBeVisible();
  await page.goBack();
  await expect(page.locator('#scene-location')).toHaveText('The Tide Cellar');
  if(!reduced)await page.keyboard.press('Escape');
  await page.keyboard.press('Escape');
  await expect(page.locator('#scene-location')).toHaveText('The Hall');
  expect(errors).toEqual([]);
});
