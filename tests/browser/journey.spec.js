import { test, expect } from '@playwright/test';

test('eclipse, first-person bridge and early arrival', async ({page})=>{
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto('/');
  await page.getByRole('button',{name:'Eclipse the moon'}).click();
  await expect(page.locator('.is-visible .world')).toHaveAttribute('data-eclipse','1');
  await page.locator('#enter').click();
  await expect(page.locator('.crossing')).toBeVisible();
  await page.locator('#skip-film').click();
  await expect(page.locator('#app')).toHaveAttribute('data-room','hall');
  await expect(page.locator('#skip-film')).toBeHidden();
  await expect(page.locator('.crossing')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('night tour pauses, resumes and hands control back to the visitor', async ({page})=>{
  test.setTimeout(60000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto('/#gate');
  await page.locator('#tour').click();
  await expect(page.locator('#tour-line')).toContainText('JiJi');
  await expect(page.locator('#app')).toHaveAttribute('data-room','hall');
  const pause=page.locator('#pause-tour');
  await pause.click();
  await expect(pause).toHaveText('Resume');
  const progress=await page.locator('#tour-progress').getAttribute('style');
  await page.waitForTimeout(420);
  await expect(page.locator('#tour-progress')).toHaveAttribute('style',progress);
  await pause.click();
  await expect(page.locator('#tour-line')).toContainText('gallery door',{timeout:17500});
  await page.keyboard.press('Escape');
  await expect(page.locator('#itinerary')).toBeHidden();
  await expect(page.locator('.is-visible .is-aimed')).toHaveAttribute('data-target','great-hall');
  await page.keyboard.press('e');
  await expect(page.locator('#app')).toHaveAttribute('data-room','great-hall',{timeout:16500});
  expect(errors).toEqual([]);
});

test('reduced motion skips the tour and bridge, keeping the hall accessible',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/#gate');
  await expect(page.locator('.gate-hit')).toBeVisible();
  await expect(page.locator('#tour')).toBeHidden();
  await expect(page.locator('.moon-hit')).toBeHidden();
  await page.locator('#enter').click();
  await expect(page.locator('#app')).toHaveAttribute('data-room','hall',{timeout:3000});
  await expect(page.locator('.crossing')).toHaveCount(0);
});

test('gatehouse and close-up share the same projection throughout the crossing',async({page})=>{
  await page.goto('/read.html');
  const samples=await page.evaluate(async()=>{
    const {crossing}=await import('/castle/journey.js');
    const layer=document.createElement('div'),door=document.createElement('div');
    layer.style.cssText='position:fixed;inset:0';
    door.style.width=Math.max(innerWidth,innerHeight*1.5)+'px';
    document.body.append(layer);layer.append(door);
    const gate=new Image();
    gate.src='/castle/assets/press/gate-v2-768.webp';
    await gate.decode();
    const frames=[],capture=CanvasRenderingContext2D.prototype.drawImage;
    let outline;
    CanvasRenderingContext2D.prototype.drawImage=function(image,x,y,w,h){
      if(this.canvas.classList.contains('crossing')){
        if(image===gate)frames.push({outline,door:[x,y,w,h]});
        else outline=[x,y,w,h];
      }
      return capture.apply(this,arguments);
    };
    const dispose=crossing(layer,door,gate,850);
    try{
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
      await new Promise(resolve=>setTimeout(resolve,1050));
      return frames;
    }finally{
      dispose();layer.remove();
      CanvasRenderingContext2D.prototype.drawImage=capture;
    }
  });
  expect(samples.length).toBeGreaterThan(0);
  for(const {outline,door} of samples){
    expect(outline).toBeDefined();
    const [x,y,w,h]=door,[a,b,u,v]=outline;
    expect(a+u/2).toBeCloseTo(x+w/2,3);
    expect(b).toBeLessThan(y-h);
    expect(b+v).toBeCloseTo(y+h,3);
  }
});
