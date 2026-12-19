import {test,expect} from '@playwright/test';
import {lookRates} from '../../castle/walk.js';

test('turn left at sea, tap the walker and walk back to the flight pier',async({page,isMobile})=>{
  test.setTimeout(68000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto('/#sea');
  await expect(page.locator('.is-visible .world')).toBeVisible();
  test.skip(!await page.locator('.keep').count(),'Illustrated mode on a browser without WebGL');
  const location=page.locator('#scene-location');
  await expect(location).toHaveText('The Sea Court');
  const {width,height}=page.viewportSize();
  const dx=-Math.PI/2/lookRates(width,height,isMobile).yaw;
  const x=(width-dx)*.5,y=height*.42;
  if(isMobile){
    const cdp=await page.context().newCDPSession(page);
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
    for(let i=1;i<=4;i++)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+dx*i/4,y}]});
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await cdp.detach();
    await page.touchscreen.tap(width*.5,height*.47);
  }else{
    await page.mouse.move(x,y);await page.mouse.down();
    await page.mouse.move(x+dx,y,{steps:5});await page.mouse.up();
    await page.mouse.click(width*.5,height*.47);
  }
  await expect(location).toHaveText('The Iron Watch',{timeout:17000});
  await expect(page.locator('.berth')).toBeHidden();
  await expect(page.locator('.pet-jiji')).toHaveCount(1);
  await page.keyboard.down('s');
  try{await expect(location).toHaveText('The Sea Court',{timeout:13000})}
  finally{await page.keyboard.up('s')}
  await page.locator('.berth').click();
  await expect(location).toHaveText('The Starwing',{timeout:25000});
  expect(errors).toEqual([]);
});
