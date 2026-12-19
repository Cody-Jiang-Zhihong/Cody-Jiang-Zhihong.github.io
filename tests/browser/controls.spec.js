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
  await send('touchMove',[a,{...b,x:b.x+36}]);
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

test('a leftward landscape thumb drag turns left about a quarter circle without moving',async({page,isMobile})=>{
  test.skip(!isMobile,'Touch surfaces only');
  test.setTimeout(66000);
  await page.setViewportSize({width:844,height:390});
  await page.goto('/#hall');
  await expect(page.locator('canvas.keep')).toBeVisible();
  const cdp=await page.context().newCDPSession(page);
  const send=(type,x)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:x?[{x,y:163,id:0}]:[]});
  await send('touchStart',670);
  for(const x of [640,570,490])await send('touchMove',x);
  await send('touchEnd');
  await expect(page.locator('#app')).toHaveClass(/has-turned/);
  await page.keyboard.press('m');
  await expect(page.locator('#plan-compass')).toHaveAttribute('transform',/rotate\(-88\./);
  await cdp.detach();
});

test('Safari swipe scrolls the document while the castle stays still',async({page,isMobile})=>{
  test.skip(!isMobile,'Touch surfaces only');
  test.setTimeout(66000);
  await page.setViewportSize({width:768,height:265});
  await page.addInitScript(()=>{
    Object.defineProperty(navigator,'userAgent',{value:'Mozilla/5.0 (iPhone) Version/27 Mobile Safari/604.1'});
    Object.defineProperty(Element.prototype,'requestFullscreen',{value:undefined});
    Object.defineProperty(Element.prototype,'webkitRequestFullscreen',{value:undefined});
  });
  await page.goto('/#hall');
  const full=page.locator('#full-view');
  await full.tap();
  await expect(full).toHaveAccessibleName('Show castle controls');
  const swipe=page.locator('#safari-swipe');
  await expect(swipe).toBeVisible();
  const a=await swipe.boundingBox();
  const cdp=await page.context().newCDPSession(page);
  const send=(type,dy)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:dy==null?[]:[{x:a.x+a.width/2,y:a.y+a.height/2-dy,id:1}]});
  await page.evaluate(()=>{window.panDone=false;window.addEventListener('scrollend',()=>{window.panDone=true},{once:true})});
  await send('touchStart',0);
  for(const d of [25,50,75,100,125])await send('touchMove',d);
  await send('touchEnd');
  await expect.poll(()=>page.evaluate(()=>window.scrollY)).toBeGreaterThan(15);
  await page.waitForFunction(()=>window.panDone);
  await page.setViewportSize({width:768,height:353});
  await expect(swipe).toBeHidden();
  await expect.poll(async()=>Math.round((await page.locator('canvas.keep').boundingBox()).y)).toBe(0);
  await expect(page.locator('canvas.keep')).toHaveCSS('height','353px');
  await full.tap();
  await expect(page.locator('#touch-tools')).toBeVisible();
  await expect.poll(()=>page.evaluate(()=>window.scrollY)).toBe(0);
  await cdp.detach();
});

test('home screen launches compact and native fullscreen tracks browser state',async({page,isMobile})=>{
  test.skip(!isMobile,'Touch surfaces only');
  test.setTimeout(66000);
  await page.goto('/#hall');
  const full=page.locator('#full-view');
  await full.tap();
  await expect(full).toHaveAccessibleName('Exit full screen');
  expect(await page.evaluate(()=>document.fullscreenElement===document.documentElement)).toBe(true);
  await page.evaluate(()=>document.exitFullscreen());
  await expect(full).toHaveAccessibleName('Full screen');
  await page.addInitScript(()=>Object.defineProperty(navigator,'standalone',{value:true}));
  await page.reload();
  await expect(full).toHaveAccessibleName('Show castle controls');
  await expect(page.locator('#focus-tip')).toBeHidden();
  await full.tap();
  await expect(page.locator('#touch-tools')).toBeVisible();
});

test('the view follows a right/up drag and reverses on a left/down drag without lifting',async({page,isMobile})=>{
  test.setTimeout(45000);
  await page.goto('/#hall');
  await expect(page.locator('canvas.keep')).toBeVisible();
  const rose=page.locator('.rose');
  await expect(rose).toBeVisible();
  // The fixed window moves across the screen opposite the camera.
  const center=()=>rose.evaluate(el=>[parseFloat(el.style.left),parseFloat(el.style.top)]);
  const [cx,cy]=await center();
  const {width,height}=page.viewportSize();
  const x=width*.64,y=height*.57,dx=isMobile?21:width*.05,dy=isMobile?18:height*.05;
  const touch=isMobile?await page.context().newCDPSession(page):null;
  const move=async(x,y)=>touch
    ?touch.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y,id:1}]})
    :page.mouse.move(x,y);
  if(touch)await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:1}]});
  else {await page.mouse.move(x,y);await page.mouse.down()}
  try{
    await move(x+dx,y-dy);
    await expect.poll(async()=>{const [u,v]=await center();return u<cx-8&&v>cy+8}).toBe(true);
    await move(x-dx,y+dy);
    await expect.poll(async()=>{const [u,v]=await center();return u>cx+8&&v<cy-8}).toBe(true);
    await move(x,y);
    await expect.poll(async()=>{const [u,v]=await center();return Math.hypot(u-cx,v-cy)}).toBeLessThan(3);
  }finally{
    if(touch){
      await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
      await touch.detach();
    }else await page.mouse.up();
  }
});
