import {test,expect} from '@playwright/test';

test('the hall responds to walking, head movement and the rose window',async({page,isMobile})=>{
  test.setTimeout(46000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto('/#hall');
  await expect(page.locator('.is-visible .world')).toBeVisible();
  if(!await page.locator('.keep').count()){
    await expect(page.locator('.is-visible .illumination')).toBeVisible();
    test.skip(true,'Illustrated mode on a browser without WebGL');
  }
  const rose=page.getByRole('button',{name:'Ring the stars'});
  await rose.click({timeout:9000});
  await expect(page.locator('#scene-announcement')).toContainText('Streams of stars');
  const before=await rose.boundingBox();
  if(isMobile){
    const joy=page.locator('#stride');
    await expect(joy).toBeVisible();
    const {x,y,width,height}=await joy.boundingBox();
    await page.mouse.move(x+width/2,y+height/2);
    await page.mouse.down();await page.mouse.move(x+width/2,y+3);
  }else await page.keyboard.down('w');
  try{
    await expect.poll(async()=> (await rose.boundingBox())?.width,{timeout:6000}).toBeGreaterThan(before.width+2);
  }finally{if(isMobile)await page.mouse.up();else await page.keyboard.up('w')}
  const {width,height}=page.viewportSize();
  await page.mouse.move(width*.6,height*.59);await page.mouse.down();
  // Keep the window in frame at the higher look sensitivity, even in portrait.
  await page.mouse.move(width*.50,height*.64,{steps:3});await page.mouse.up();
  await expect.poll(async()=> (await rose.boundingBox())?.x??Infinity).toBeLessThan(before.x-8);
  await page.locator('#map-control').click();
  await expect(page.locator('#map-dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('.keep')).toBeVisible();
  expect(errors).toEqual([]);
});

test('the map leads up to the terrace and illustrated mode restores the hall',async({page})=>{
  test.setTimeout(48000);
  await page.goto('/#hall');
  await expect(page.locator('.is-visible .world')).toBeVisible();
  test.skip(!await page.locator('.keep').count(),'Illustrated mode on a browser without WebGL');
  await page.locator('#map-control').click();
  await expect(page.locator('#plan-compass')).toHaveAttribute('transform',/translate/);
  await page.locator('#plan-terrace').click();
  await expect(page.locator('#scene-location')).toHaveText('The Moon Terrace',{timeout:24000});
  await expect(page.locator('#return-hall')).toBeVisible();
  await page.locator('#view-mode').click();
  await expect(page.locator('#scene-location')).toHaveText('The Hall');
  await expect(page.locator('#return-hall')).toBeHidden();
  await expect(page.locator('.keep')).toHaveCount(0);
  await page.locator('#view-mode').click();
  await expect(page.locator('.keep')).toBeVisible();
});

test('the observatory approach passes between the two door guards',async({page})=>{
  test.setTimeout(52000);
  await page.goto('/#hall');
  await expect(page.locator('.is-visible .world')).toBeVisible();
  test.skip(!await page.locator('.keep').count(),'Illustrated mode without WebGL');
  const entrance=page.locator('.is-visible [data-target="observatory"]');
  await expect(entrance).toBeVisible();
  await entrance.press('Enter');
  await expect(page.locator('#app')).toHaveAttribute('data-room','observatory',{timeout:35000});
  await expect(page).toHaveURL(/#observatory$/);
});
