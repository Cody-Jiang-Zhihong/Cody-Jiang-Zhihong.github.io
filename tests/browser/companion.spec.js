import {test,expect} from '@playwright/test';

test('JiJi comes when called, can be petted, and stays with the visitor upstairs',async({page,isMobile})=>{
  test.setTimeout(65000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto('/#hall');
  await expect(page.locator('.is-visible .world')).toBeVisible();
  test.skip(!await page.locator('.keep').count(),'The illustrated fallback has no 3D companion');
  const cat=page.getByRole('button',{name:'Pet JiJi'});
  await expect(cat).toBeInViewport({ratio:.8});
  const start=await cat.boundingBox();
  if(isMobile){
    const cdp=await page.context().newCDPSession(page);
    const {width,height}=page.viewportSize();
    // Summon on open floor. Pressing JiJi's hit area is the separate pet action.
    const point=await page.evaluate(([w,h])=>{
      for(const v of [.61,.59,.63,.674])for(const u of [.51,.4,.6]){
        const x=w*u,y=h*v;
        if(document.elementFromPoint(x,y)?.matches('canvas.keep'))return {x,y};
      }
    },[width,height]);
    expect(point).toBeDefined();
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]});
    await expect(page.locator('#scene-announcement')).toContainText('JiJi comes');
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await cdp.detach();
  }else await page.keyboard.press('j');
  await expect.poll(async()=> (await cat.boundingBox())?.width).toBeGreaterThan(start.width*1.29);
  await page.locator('#sound').click();
  if(isMobile)await cat.tap();else await cat.click();
  await expect(page.locator('#scene-announcement')).toContainText('purrs');
  await page.locator('#sound').click();
  await page.locator('#map-control').click();
  await page.locator('#plan-terrace').click();
  await expect(page.locator('#scene-location')).toHaveText('The Moon Terrace',{timeout:28000});
  await expect(cat).toBeInViewport({ratio:.42,timeout:9000});
  await expect(page.locator('.pet-jiji')).toHaveCount(1);
  await page.locator('#view-mode').click();
  await expect(page.locator('.pet-jiji')).toHaveCount(0);
  await page.locator('#view-mode').click();
  await expect(cat).toBeVisible();
  expect(errors).toEqual([]);
});
