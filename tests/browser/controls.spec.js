import {test,expect} from '@playwright/test';

test('two thumbs can move and turn independently, then stop, crouch and jump',async({page,isMobile})=>{
  test.skip(!isMobile,'Touch surfaces only');
  test.setTimeout(88000);
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('/#hall');
  const up=page.locator('#pad-up'),flower=page.locator('.rose');
  await expect(up).toBeVisible();
  const {width,height}=page.viewportSize();
  const cdp=await page.context().newCDPSession(page);
  const send=(type,touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints});
  const box=await up.boundingBox(),a={x:box.x+box.width/2,y:box.y+box.height/2,id:0};
  const b={x:width*.72,y:height*.59,id:1};
  const start=await flower.boundingBox();
  await send('touchStart',[a]);
  await expect(up).toHaveClass(/held/);
  await send('touchStart',[a,b]);
  await send('touchMove',[a,{...b,x:b.x-36}]);
  await expect(up).toHaveClass(/held/);
  await expect.poll(async()=> (await flower.boundingBox())?.x).toBeLessThan(start.x-10);
  await expect.poll(async()=> (await flower.boundingBox())?.width).toBeGreaterThan(start.width+3);
  await send('touchEnd',[]);
  await expect(up).not.toHaveClass(/held/);
  const low=page.locator('#crouch');
  await low.tap();await expect(low).toHaveAttribute('aria-pressed','true');
  await page.locator('#leap').tap();await expect(low).toHaveAttribute('aria-pressed','false');
  await cdp.detach();
  expect(errors).toEqual([]);
});

test('immersive controls survive landscape rotation without native fullscreen',async({page,isMobile})=>{
  test.skip(!isMobile,'Touch surfaces only');
  test.setTimeout(66000);
  await page.addInitScript(()=>{
    Object.defineProperty(Element.prototype,'requestFullscreen',{value:undefined});
    Object.defineProperty(Element.prototype,'webkitRequestFullscreen',{value:undefined});
  });
  await page.goto('/#hall');
  const full=page.locator('#full-view');
  await full.tap();
  await expect(full).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('#touch-tools')).toBeHidden();
  expect(await page.evaluate(()=>!!document.fullscreenElement)).toBe(false);
  await page.setViewportSize({width:768,height:265});
  await expect(page.locator('canvas.keep')).toHaveCSS('height','265px');
  for(const id of ['#stride','#leap','#full-view','#menu-control'])await expect(page.locator(id)).toBeInViewport({ratio:.99});
  await full.tap();
  await expect(full).toHaveAttribute('aria-pressed','false');
  await expect(page.locator('#map-control')).toBeVisible();
  await page.locator('#map-control').tap();
  await expect(page.locator('#map-dialog')).toBeVisible();
});
