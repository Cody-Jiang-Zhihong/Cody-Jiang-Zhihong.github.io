import {test,expect} from '@playwright/test';

test('connected floors have no stair shortcuts, even on the map',async({page,isMobile})=>{
  test.setTimeout(98000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>localStorage.setItem('castle.motion','off'));
  await page.goto('/#hall');
  await expect(page.locator('#view-mode')).toHaveAttribute('aria-pressed','true');
  await expect(page.locator(isMobile?'.room-name .gesture':'#room-subtitle')).toBeVisible();
  await expect(page.locator('#effects')).toHaveAttribute('aria-pressed',isMobile?'false':'true');
  await expect(page.locator('[data-stairs],#plan-bedroom')).toHaveCount(0);
  await page.locator('#map-control').click();
  await expect(page.locator('.stair-directions')).toContainText('turn right');
  await expect(page.locator('#map-dialog')).not.toContainText('Cellar');
  await page.locator('#close-map').click();
  await page.locator('#menu-control').click();
  await expect(page.locator('.illustration-link:visible')).toHaveCount(0);
  for(const [zone,target] of [['cellar','moonwell'],['bedroom','lamp']]){
    await page.goto('/?walk='+zone+'#'+zone);
    await expect(page.locator('#return-hall')).toBeHidden();
    const button=page.locator('[data-target='+target+']');
    await expect(button).not.toHaveClass(/outside/,{timeout:37000});
    await button.click({timeout:17000});
    await expect(button).toHaveAttribute('aria-pressed','true');
    await page.locator('#map-control').click();
    await expect(page.locator('.floor-plan button:visible')).toHaveCount(0);
  }
  expect(errors).toEqual([]);
});

test('3D launches from the gate and effects never replace the camera',async({page,isMobile})=>{
  test.setTimeout(60000);
  await page.goto('/');
  await page.locator('#enter').click();
  await expect(page.locator('.keep')).toBeVisible({timeout:28000});
  const initial=await page.locator('canvas.keep').elementHandle();
  await page.locator('#effects').click();
  expect(await initial.evaluate(n=>n.isConnected)).toBeTruthy();
  await page.locator('#view-mode').click();
  await expect(page.locator('.keep')).toHaveCount(0);
  await page.locator('#view-mode').click();
  await expect(page.locator('.keep')).toHaveCount(1);
});

test('a browser without WebGL identifies the fallback and offers both rooms',async({page})=>{
  await page.addInitScript(()=>Object.defineProperty(window,'WebGLRenderingContext',{value:null}));
  await page.goto('/#hall');
  await expect(page.locator('#mode-notice')).toBeVisible();
  await page.locator('#menu-control').click();
  await page.locator('.illustration-link[href="#cellar"]').click();
  await expect(page.locator('#scene-location')).toHaveText('The Tide Cellar');
  await page.locator('#return-hall').click();
  await page.locator('#menu-control').click();
  await page.locator('.illustration-link[href="#bedroom"]').click();
  await expect(page.locator('#scene-location')).toHaveText('Cody’s Bedroom');
});

test('board and return by the gangway without unloading the sea or interrupting audio',async({page,isMobile})=>{
  test.setTimeout(103000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto('/#sea');
  const button=page.locator('.berth');
  const tap=async el=>isMobile?el.tap({timeout:10000}):el.click({timeout:10000});
  const frame=await page.locator('canvas.keep').elementHandle();
  await expect(button).toHaveText(/Board the Starwing/);
  await tap(page.locator('#sound'));
  await expect(page.locator('#sound')).toHaveAttribute('aria-pressed','true');
  await tap(button);
  await expect(page.locator('#scene-location')).toHaveText('Starwing Pier',{timeout:25000});
  await expect(button).toHaveText('Return to the pier',{timeout:37000});
  await expect(page).toHaveURL(/#sea$/);
  await tap(button);
  await expect(page.locator('#scene-location')).toHaveText('The Sea Court',{timeout:42000});
  await expect(page.locator('#sound')).toHaveAttribute('aria-pressed','true');
  await tap(page.locator('#sound'));
  expect(await frame.evaluate(n=>n.isConnected)).toBeTruthy();
  expect(errors).toEqual([]);
});
